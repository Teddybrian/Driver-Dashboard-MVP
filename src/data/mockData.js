// ============================================================
// mockData.js — Fake Backend / Mock API Layer
// ============================================================

// The logged-in driver's account information.
export const mockCustomer = {
  id: "cust_9921",                        // Unique ID for this customer
  name: "Alex Rivera",                    // Display name shown in the header
  email: "alex.rivera@gigdrive.com",      // Email shown under the name
  walletBalance: 45.0,                    // Money available in their wallet (dollars)
};

// The list of insurance policies belonging to this customer.
export const mockPolicies = [
  {
    id: "pol_01",                           // Unique ID used to identify this policy
    type: "On-Demand Delivery Premium",     // Human-readable policy name shown on the card
    premiumAmount: 50.0,                    // How much this policy costs per month
    status: "LAPSED",                       // Current state: ACTIVE | LAPSED | PENDING | UNDER_REVIEW
  },
  {
    id: "pol_02",
    type: "Third-Party Courier Liability",
    premiumAmount: 15.0,
    status: "ACTIVE",
  },
];


export const simulateApiDelay = (ms = 2000) =>
  new Promise((resolve) => setTimeout(resolve, ms));
