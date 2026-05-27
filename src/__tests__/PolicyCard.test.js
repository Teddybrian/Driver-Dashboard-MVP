// ============================================================
// PolicyCard.test.js — Policy Card Component Tests
// ============================================================
// These tests verify the PolicyCard component's behaviour:
//   - Correct badge shown for each status
//   - Correct action button shown for each status
//   - Click handlers fire with the right arguments
//   - Loading (renewing) state disables the button
//   - Success banner appears when showSuccess=true
//   - High Priority banner appears for large claims
// ============================================================

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import PolicyCard from "../components/Dashboard/PolicyCard";

// ── Test Helper ──
// Renders a PolicyCard with default props.
// Pass an "overrides" object to change specific props for a test.

const renderCard = (overrides = {}) => {
  // Default props — a basic ACTIVE policy with mock functions
  const defaults = {
    policy: {
      id: "pol_01",
      type: "On-Demand Delivery Premium",
      premiumAmount: 50.0,
      status: "ACTIVE",
    },
    isRenewing: false,    // Not currently loading
    showSuccess: false,   // No success banner
    onRenew: jest.fn(),   // jest.fn() creates a mock function we can spy on
    onFileClaim: jest.fn(),
  };

  // Spread defaults first, then overrides on top.
  // If overrides contains a "policy" key, it replaces the entire default policy object.
  return render(<PolicyCard {...defaults} {...overrides} />);
};

// ─────────────────────────────────────────────
// Group 1: Status Badge rendering
// Verifies each status shows the correct badge with the correct CSS class
// ─────────────────────────────────────────────
describe("PolicyCard — status badges", () => {

  test("ACTIVE policy shows green Active badge", () => {
    renderCard({ policy: { id: "p1", type: "Test", premiumAmount: 10, status: "ACTIVE" } });
    const badge = screen.getByText("Active");
    expect(badge).toBeInTheDocument();
    // toHaveClass checks that the element has this CSS class applied to it
    expect(badge).toHaveClass("badge--active"); // Green styling
  });

  test("LAPSED policy shows red Lapsed badge", () => {
    renderCard({ policy: { id: "p1", type: "Test", premiumAmount: 10, status: "LAPSED" } });
    const badge = screen.getByText("Lapsed");
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass("badge--lapsed"); // Red styling
  });

  test("UNDER_REVIEW policy shows blue Under Review badge", () => {
    renderCard({ policy: { id: "p1", type: "Test", premiumAmount: 10, status: "UNDER_REVIEW" } });
    const badge = screen.getByText("Under Review");
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass("badge--review"); // Blue styling
  });
});

// ─────────────────────────────────────────────
// Group 2: Action buttons (correct button shown for each status)
// ─────────────────────────────────────────────
describe("PolicyCard — action buttons", () => {

  test("ACTIVE policy shows 'File a Claim' button", () => {
    renderCard(); // Default is ACTIVE
    // getByRole("button") finds a <button> element with an accessible name matching the regex
    expect(screen.getByRole("button", { name: /file a claim/i })).toBeInTheDocument();
  });

  test("LAPSED policy shows 'Renew Policy' button", () => {
    renderCard({ policy: { id: "p1", type: "Test", premiumAmount: 10, status: "LAPSED" } });
    // We use getByText here because the aria-label includes the policy type name
    expect(screen.getByText("Renew Policy")).toBeInTheDocument();
  });

  test("ACTIVE policy does NOT show 'Renew Policy' button", () => {
    renderCard();
    // queryByRole returns null if not found (unlike getByRole which throws)
    // not.toBeInTheDocument() asserts the element is absent
    expect(screen.queryByRole("button", { name: /renew policy/i })).not.toBeInTheDocument();
  });

  test("LAPSED policy does NOT show 'File a Claim' button", () => {
    renderCard({ policy: { id: "p1", type: "Test", premiumAmount: 10, status: "LAPSED" } });
    expect(screen.queryByRole("button", { name: /file a claim/i })).not.toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────
// Group 3: Click handlers
// Verifies the correct function is called with the correct argument
// ─────────────────────────────────────────────
describe("PolicyCard — click handlers", () => {

  test("clicking 'File a Claim' calls onFileClaim with the policy ID", () => {
    const onFileClaim = jest.fn(); // Create a fresh mock function for this test
    renderCard({ onFileClaim });
    fireEvent.click(screen.getByRole("button", { name: /file a claim/i }));
    // toHaveBeenCalledWith checks the function was called with exactly "pol_01"
    expect(onFileClaim).toHaveBeenCalledWith("pol_01");
    // toHaveBeenCalledTimes ensures it was called exactly once (no double-fire)
    expect(onFileClaim).toHaveBeenCalledTimes(1);
  });

  test("clicking 'Renew Policy' calls onRenew with the policy ID", () => {
    const onRenew = jest.fn();
    renderCard({
      policy: { id: "pol_01", type: "Test", premiumAmount: 10, status: "LAPSED" },
      onRenew,
    });
    fireEvent.click(screen.getByText("Renew Policy"));
    expect(onRenew).toHaveBeenCalledWith("pol_01");
  });
});

// ─────────────────────────────────────────────
// Group 4: Loading / double-click protection
// Verifies the Renew button is properly disabled during loading
// ─────────────────────────────────────────────
describe("PolicyCard — renew loading state", () => {

  test("Renew button is disabled when isRenewing=true", () => {
    renderCard({
      policy: { id: "p1", type: "Test", premiumAmount: 10, status: "LAPSED" },
      isRenewing: true, // Simulate the loading state
    });
    // toBeDisabled checks the HTML "disabled" attribute is present
    // A disabled button cannot be clicked at all
    expect(screen.getByRole("button", { name: /renew/i })).toBeDisabled();
  });

  test("shows 'Renewing…' text inside the button during loading", () => {
    renderCard({
      policy: { id: "p1", type: "Test", premiumAmount: 10, status: "LAPSED" },
      isRenewing: true,
    });
    // The button text should change from "Renew Policy" to "Renewing…"
    expect(screen.getByText(/renewing/i)).toBeInTheDocument();
  });

  test("onRenew is NOT called when the button is disabled (double-click guard)", () => {
    const onRenew = jest.fn();
    renderCard({
      policy: { id: "p1", type: "Test", premiumAmount: 10, status: "LAPSED" },
      isRenewing: true, // Button is disabled
      onRenew,
    });
    // Try to click the disabled button
    fireEvent.click(screen.getByRole("button", { name: /renew/i }));
    // The function should NOT have been called — the disabled attribute blocks it
    expect(onRenew).not.toHaveBeenCalled();
  });
});

// ─────────────────────────────────────────────
// Group 5: Banners (success + high priority)
// ─────────────────────────────────────────────
describe("PolicyCard — banners", () => {

  test("shows success banner when showSuccess=true", () => {
    renderCard({
      policy: { id: "p1", type: "Test", premiumAmount: 10, status: "ACTIVE" },
      showSuccess: true, // Trigger the success banner
    });
    // The green "Policy renewed successfully!" banner should be visible
    expect(screen.getByText(/policy renewed successfully/i)).toBeInTheDocument();
  });

  test("does not show success banner by default (showSuccess=false)", () => {
    renderCard(); // Default: showSuccess is false
    expect(screen.queryByText(/policy renewed successfully/i)).not.toBeInTheDocument();
  });

  test("shows High Priority banner when policy.highPriority=true", () => {
    renderCard({
      policy: {
        id: "p1",
        type: "Test",
        premiumAmount: 10,
        status: "UNDER_REVIEW",
        highPriority: true, // Set by fileClaim() when amount > $500
      },
    });
    // The purple "High Priority Review" banner should be visible at the top of the card
    expect(screen.getByText(/high priority review/i)).toBeInTheDocument();
  });
});
