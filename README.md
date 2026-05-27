# GigShield — Driver Dashboard MVP

A pay-as-you-go micro-insurance platform for gig economy drivers and riders.

---

## Setup Instructions

Get the app running in under 3 minutes:

### Prerequisites
- [Node.js](https://nodejs.org/) v16 or higher
- npm (comes with Node.js)

### Steps

**1. Extract the project zip and open the folder**
```bash
cd gig-insurance
```

**2. Install dependencies** (~2–3 minutes on first run)
```bash
npm install
```
You should see `added 1296 packages` when complete.

**3. Start the development server**
```bash
npm start
```

Your browser will automatically open `http://localhost:3000`.

> **Windows / OneDrive users:** If `npm install` is slow or fails, move the project
> out of OneDrive (e.g. to `C:\Projects\gig-insurance`) before running install.

---

## Running Tests

```bash
npm test
```

Press `a` to run all tests. Results appear in your terminal.

To run a specific test file:
```bash
npm test -- --testPathPattern=pricingLogic
npm test -- --testPathPattern=PremiumCalculator
npm test -- --testPathPattern=PolicyCard
```

---

## Features

| Task | Feature |
|---|---|
| Task 1 | Driver dashboard — profile, wallet, policy cards with status badges |
| Task 2 | Real-time premium calculator — updates instantly, no submit button |
| Task 3 | Claims modal — form validation, UNDER_REVIEW status, high-priority flagging |
| Task 4 | Renew Policy — double-click protection, 2s delay, spinner, success banner |
| Task 5 | 20+ unit and component tests (Jest + React Testing Library) |

---

## Project Structure

```
src/
├── App.js                              # Root component, tab routing, modal state
├── styles.css                          # Global styles — dark theme, fully responsive
├── data/
│   └── mockData.js                     # Mock API layer (customer + policies)
├── utils/
│   └── pricingLogic.js                 # Pure pricing function (independently testable)
├── hooks/
│   └── useAppState.js                  # App state + calculator hook
├── __tests__/
│   ├── pricingLogic.test.js            # 15 unit tests for pricing scenarios
│   ├── PremiumCalculator.test.js       # 13 component tests (RTL)
│   └── PolicyCard.test.js              # 14 component tests (RTL)
└── components/
    ├── Dashboard/
    │   ├── CustomerHeader.js           # Avatar, name, email, wallet balance
    │   ├── PolicyList.js               # Policy grid container
    │   └── PolicyCard.js               # Card with badge, actions, banners
    ├── Calculator/
    │   └── PremiumCalculator.js        # Age slider, vehicle selector, counter
    ├── Claims/
    │   └── ClaimModal.js               # Validated claim form, focus trap
    └── shared/
        ├── StatusBadge.js              # ACTIVE / PENDING / LAPSED / UNDER_REVIEW
        └── Spinner.js                  # SVG loading spinner
```

---

## Pricing Logic

| Factor | Rule |
|---|---|
| Base rate | $50/month |
| Age < 25 | +20% of base rate (+$10) |
| Motorcycle | +$10 |
| Car | +$20 |
| Electric Scooter | −$5 |
| Each past claim | +$15 |

**Example — Under 25 + Car + 2 claims:**
`$50 + $10 (age) + $20 (car) + $30 (2 claims) = $110/month`

---

## Scaling Question

### How would you optimize the frontend to handle 100+ insurance transactions per user?

**1. Virtualized list rendering**

The biggest win. Rendering 100+ DOM nodes at once causes layout thrashing and slow
paints. Using a windowing library like `react-window` or `@tanstack/virtual` means
only the ~10 visible rows are mounted in the DOM at any time, regardless of total
dataset size. Scroll performance stays smooth even at 10,000 rows.

```jsx
import { FixedSizeList } from "react-window";

<FixedSizeList height={600} itemCount={transactions.length} itemSize={80}>
  {({ index, style }) => (
    <TransactionRow style={style} data={transactions[index]} />
  )}
</FixedSizeList>
```

**2. Pagination or infinite scroll (server-side)**

Never load all 100+ transactions at once. Use cursor-based pagination from the API
and fetch the next page as the user scrolls. This keeps the initial payload small
and avoids unnecessary data transfer.

**3. Memoization to prevent unnecessary re-renders**

Wrap list item components in `React.memo` so they only re-render when their own
data changes, not when unrelated state updates (like a modal opening) cause the
parent to re-render.

```jsx
const TransactionRow = React.memo(({ transaction }) => { ... });
```

Use `useMemo` for expensive derived values like filtered/sorted transaction lists,
and `useCallback` for event handlers passed as props.

**4. Optimistic UI updates**

For status changes (renewing a policy, filing a claim), update the UI immediately
before the API responds. This removes the perceived waiting time entirely. Roll back
the change if the API call fails.

**5. Search and filter on the server, not the client**

Filtering 100+ transactions client-side is fine, but at 1,000+ it becomes slow.
Debounce filter inputs (300ms) and send filter params to the API instead of
filtering a large local array on every keystroke.

**6. Code splitting**

Split the Calculator and Claims views into lazy-loaded chunks so the initial bundle
only loads the Dashboard. Each tab loads its own code on first visit.

```jsx
const PremiumCalculator = React.lazy(() => import("./components/Calculator/PremiumCalculator"));
```

These six strategies together would handle 100+ transactions without any perceptible
lag on mid-range mobile devices — the primary hardware target for gig economy drivers.
