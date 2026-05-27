// ============================================================
// PolicyList.js — Container for All Policy Cards
// ============================================================
// This component renders the "Your Policies" section heading
// PROPS (passed in from App.js via PolicyList):
//   policies        — array of policy objects to display
//   renewingPolicies — object tracking which policies are loading
//   successBanners   — object tracking which policies show success
//   onRenew          — function to call when Renew is clicked
//   onFileClaim      — function to call when File a Claim is clicked
// ============================================================

import React from "react";
import PolicyCard from "./PolicyCard";

export default function PolicyList({
  policies,
  renewingPolicies,
  successBanners,
  onRenew,
  onFileClaim,
}) {
  return (
    // <section> is a semantic HTML element grouping related content together
    <section className="policy-list">

      {/* Section header: title and policy count */}
      <div className="policy-list__header">
        <h2 className="policy-list__title">Your Policies</h2>

        {/* Show how many policies exist — e.g. "2 total" */}
        {/* policies.length is the number of items in the policies array */}
        <span className="policy-list__count">{policies.length} total</span>
      </div>

      {/* The grid container — CSS makes it responsive (1 column on mobile, 2 on desktop) */}
      <div className="policy-list__grid">

        {/* Loop over every policy and render a PolicyCard for each one */}
        {/* .map() creates a new array of JSX elements from the policies array */}
        {policies.map((policy) => (
          <PolicyCard
            // key={policy.id} is REQUIRED by React when rendering lists.
            key={policy.id}

            policy={policy} // Pass the full policy object to the card

            // !! converts a value to a strict boolean (true or false).
            // renewingPolicies["pol_01"] might be undefined (falsy) or true.
            // !!undefined = false, !!true = true. This ensures the prop is always boolean.
            isRenewing={!!renewingPolicies[policy.id]}

            // Same pattern: check if this policy's ID has a truthy success banner value
            showSuccess={!!successBanners[policy.id]}

            // Pass the handler functions through to each card
            onRenew={onRenew}
            onFileClaim={onFileClaim}
          />
        ))}
      </div>
    </section>
  );
}
