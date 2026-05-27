// ============================================================
// PolicyCard.js — Individual Insurance Policy Card
// ============================================================
// Displays a single insurance policy with:
//   - Status badge (Active / Lapsed / Under Review)
//   - Policy name and monthly premium amount
//   - Action button that changes based on the policy status:
//       ACTIVE       → "File a Claim" button
//       LAPSED       → "Renew Policy" button (with loading state)
//       UNDER_REVIEW → Status message (no button)
//   - High Priority banner for claims over $500
//   - Success banner after successful renewal
// ============================================================

import React from "react";
import StatusBadge from "../shared/StatusBadge"; // Coloured status pill
import Spinner from "../shared/Spinner";         // Animated loading circle

export default function PolicyCard({
  policy,
  isRenewing,
  showSuccess,
  onRenew,
  onFileClaim,
}) {

  // Pre-compute boolean flags for the policy's current status.
  const isActive = policy.status === "ACTIVE";
  const isLapsed = policy.status === "LAPSED";
  const isUnderReview = policy.status === "UNDER_REVIEW";

  return (
    
    <article className={`policy-card policy-card--${policy.status.toLowerCase().replace("_", "-")}`}>

      {/* ── High Priority Banner ── */}
      {/* Only shown when a claim over $500 was filed on this policy */}
      {/* "policy.highPriority &&" means: only render this div if highPriority is true */}
      {policy.highPriority && (
        <div className="policy-card__priority-banner">
          ⚠️ High Priority Review
        </div>
      )}

      {/* ── Success Banner ── */}
      {/* Shown for 4 seconds after a policy is successfully renewed */}
      {/* role="alert" makes screen readers announce this message immediately */}
      {showSuccess && (
        <div className="policy-card__success-banner" role="alert">
          ✅ Policy renewed successfully!
        </div>
      )}

      {/* ── Card Header: Icon + Status Badge + Policy ID ── */}
      <div className="policy-card__header">

        {/* Decorative icon that changes based on policy status */}
        {/* 🛡️ for active/under review, 📋 for lapsed */}
        <div className="policy-card__icon" aria-hidden="true">
          {isActive || isUnderReview ? "🛡️" : "📋"}
        </div>

        <div className="policy-card__meta">
          {/* The coloured status badge component */}
          <StatusBadge status={policy.status} />
          <p className="policy-card__id">ID: {policy.id}</p>
        </div>
      </div>

      {/* ── Card Body: Policy Name + Premium Amount ── */}
      <div className="policy-card__body">
        <h3 className="policy-card__type">{policy.type}</h3>

        {/* Premium display row */}
        <div className="policy-card__premium">
          <span className="policy-card__premium-label">Monthly Premium</span>
          {/* .toFixed(2) ensures dollars always show cents: $50 → "$50.00" */}
          <span className="policy-card__premium-amount">
            ${policy.premiumAmount.toFixed(2)}
          </span>
        </div>

        {/* Show the claim amount only if this policy is under review AND has a claim */}
        {/* The "&&" means both conditions must be true for this to render */}
        {isUnderReview && policy.claimAmount && (
          <p className="policy-card__claim-info">
            Claim filed: ${policy.claimAmount.toFixed(2)}
          </p>
        )}
      </div>

      {/* ── Card Actions: Buttons / Status Message ── */}
      <div className="policy-card__actions">

        {/* "File a Claim" button — only shown on ACTIVE policies */}
        {isActive && (
          <button
            className="btn btn--primary"
            // Arrow function () => ensures we pass the policy ID, not the click event object
            onClick={() => onFileClaim(policy.id)}
            // aria-label provides a descriptive label for screen readers
            aria-label={`File a claim for ${policy.type}`}
          >
            File a Claim
          </button>
        )}

        {/* "Renew Policy" button — only shown on LAPSED policies */}
        {isLapsed && (
          <button
            // Dynamically add "btn--loading" class when the renewal is in progress
            className={`btn btn--renew ${isRenewing ? "btn--loading" : ""}`}
            onClick={() => onRenew(policy.id)}

            // disabled={true} prevents ALL clicks — this is the HTML-level protection
            // Combined with the hook's guard, this gives two layers of double-click prevention
            disabled={isRenewing}

            // aria-busy tells screen readers the button is processing
            aria-busy={isRenewing}
            aria-label={`Renew ${policy.type}`}
          >
            {/* Show different content inside the button based on loading state */}
            {/* <> </> is a React Fragment — groups elements without adding a DOM wrapper */}
            {isRenewing ? (
              <>
                <Spinner size={15} />       {/* Animated spinner icon */}
                <span>Renewing…</span>       {/* Loading text */}
              </>
            ) : (
              <>
                {/* Normal button text when not loading */}
                <span>Renew Policy</span>
              </>
            )}
          </button>
        )}

        {/* Status message — shown instead of a button when claim is under review */}
        {isUnderReview && (
          <p className="policy-card__review-note">
            🔍 Your claim is being reviewed
          </p>
        )}
      </div>
    </article>
  );
}
