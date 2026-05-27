// ============================================================
// useAppState.js — Application State & Logic (Custom Hooks)
// ============================================================
// This file contains all the STATE MANAGEMENT for the app.
// This file exports TWO hooks:
//   1. useAppState      — manages policies, renewing, claims
//   2. usePremiumCalculator — manages calculator inputs and output
// ============================================================

import { useState, useCallback } from "react";
import { mockCustomer, mockPolicies, simulateApiDelay } from "../data/mockData";
import { calculatePremium } from "../utils/pricingLogic";

// ─────────────────────────────────────────────
// Hook 1: useAppState
// Manages all dashboard data — customer, policies,
// renewal loading states, and success banners.
// ─────────────────────────────────────────────
export function useAppState() {

  // Customer data never changes, so we don't need a setter — hence [customer] not [customer, setCustomer]
  const [customer] = useState(mockCustomer);

  // The list of insurance policies. This CAN change (renewing, filing claims).
  const [policies, setPolicies] = useState(mockPolicies);

  // Tracks which policies are currently being renewed..
  const [renewingPolicies, setRenewingPolicies] = useState({});

  // Tracks which policies should currently show a "renewed successfully!" banner.
  const [successBanners, setSuccessBanners] = useState({});

  // ─────────────────────────────────────────────
  // renewPolicy — Handles the "Renew Policy" button click
  // ─────────────────────────────────────────────
  const renewPolicy = useCallback(
    async (policyId) => {
      // DOUBLE-CLICK GUARD: If this policy is already being renewed,
      // exit immediately.
      if (renewingPolicies[policyId]) return;

      // Mark this specific policy as "currently renewing".
      setRenewingPolicies((prev) => ({ ...prev, [policyId]: true }));

      // Pause here for 2 seconds to simulate a real network request.
      await simulateApiDelay(2000);

      // Update the policy's status from "LAPSED" to "ACTIVE".
      setPolicies((prev) =>
        prev.map((p) => (p.id === policyId ? { ...p, status: "ACTIVE" } : p))
      );

      // Mark this policy as no longer renewing (re-enable the button).
      setRenewingPolicies((prev) => ({ ...prev, [policyId]: false }));

      // Show the success banner for this policy.
      setSuccessBanners((prev) => ({ ...prev, [policyId]: true }));

      // Auto-hide the success banner after 4 seconds
      setTimeout(() => {
        setSuccessBanners((prev) => ({ ...prev, [policyId]: false }));
      }, 4000);
    },
    [renewingPolicies] // useCallback re-creates this function only when renewingPolicies changes
  );

  // ─────────────────────────────────────────────
  // fileClaim — Handles claim form submission
  // ─────────────────────────────────────────────
  const fileClaim = useCallback((policyId, claimAmount) => {
    // parseFloat converts the string from the input field ("150.00")
    const amount = parseFloat(claimAmount);

    // Update the policy: change its status and add claim details.
    setPolicies((prev) =>
      prev.map((p) => {
        // Skip policies that don't match — return them unchanged
        if (p.id !== policyId) return p;

        // For the matching policy, spread all existing fields and override:
        return {
          ...p,
          status: "UNDER_REVIEW",        // Change status immediately in the UI
          highPriority: amount > 500,     // Flag claims over $500 for priority review
          claimAmount: amount,            // Store the amount to display on the card
        };
      })
    );
  }, []); // No dependencies — this function never needs to be recreated

  return { customer, policies, renewingPolicies, successBanners, renewPolicy, fileClaim };
}

// ─────────────────────────────────────────────
// Hook 2: usePremiumCalculator
// Manages the three calculator inputs and computes
// the live premium total using the pricingLogic utility.
// ─────────────────────────────────────────────
export function usePremiumCalculator() {

  const [age, setAge] = useState(30);              // Default age: 30
  const [vehicleType, setVehicleType] = useState("Car"); // Default vehicle: Car
  const [claimsHistory, setClaimsHistory] = useState(0); // Default claims: 0

  const { baseRate: BASE_RATE, ageFactor, vehicleFactor, claimsFactor, total: totalPremium } =
    calculatePremium(age, vehicleType, claimsHistory);


  return {
    age, setAge,                           // Current age value + function to change it
    vehicleType, setVehicleType,           // Current vehicle + function to change it
    claimsHistory, setClaimsHistory,       // Current claim count + function to change it
    totalPremium,                          // The final calculated total ($)
    BASE_RATE,                             // The $50 base rate (shown in breakdown)
    ageFactor,                             // Age surcharge amount (shown in breakdown)
    vehicleFactor,                         // Vehicle surcharge/discount (shown in breakdown)
    claimsFactor,                          // Claims surcharge amount (shown in breakdown)
  };
}
