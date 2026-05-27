// ============================================================
// App.js — Root Component (The Manager)
// ============================================================
//   - It decides which "room" (tab) to show
//   - It passes data down to child components
//   - It handles the modal (claim form) open/close state
//
// All other components are "children" that App renders.
// ============================================================

import React, { useState } from "react";

// Import all the child components this file needs to render
import CustomerHeader from "./components/Dashboard/CustomerHeader";
import PolicyList from "./components/Dashboard/PolicyList";
import PremiumCalculator from "./components/Calculator/PremiumCalculator";
import ClaimModal from "./components/Claims/ClaimModal";

// Import the custom hook that holds all app state and logic
import { useAppState } from "./hooks/useAppState";

// Import the global stylesheet (applies to the whole app)
import "./styles.css";

export default function App() {

  // Pull all state and action functions from the custom hook.
  const {
    customer,          // The driver's profile data (name, email, wallet)
    policies,          // Array of insurance policy objects
    renewingPolicies,  // Object tracking which policies are currently being renewed
    successBanners,    // Object tracking which policies show a success message
    renewPolicy,       // Function to renew a lapsed policy
    fileClaim,         // Function to submit a claim on an active policy
  } = useAppState();

  // Track which tab is currently visible: "dashboard" or "calculator"
  const [activeTab, setActiveTab] = useState("dashboard");

  // Track whether the claims modal is open and which policy it's for.
  const [claimModal, setClaimModal] = useState(null);

  // ─────────────────────────────────────────────
  // Event Handlers
  // ─────────────────────────────────────────────

  // Called when the user clicks "File a Claim" on a policy card.
  const handleOpenClaim = (policyId) => {
    const policy = policies.find((p) => p.id === policyId); // Find the policy by ID
    if (policy) {
      // Store the policyId and policyType so the modal knows what to display
      setClaimModal({ policyId, policyType: policy.type });
    }
  };

  // Called when the user clicks "Cancel" or the X button in the modal.
  const handleCloseClaim = () => setClaimModal(null);

  // Called when the user submits the claim form inside the modal.
  const handleSubmitClaim = (policyId, amount) => {
    fileClaim(policyId, amount);
  };

  // ─────────────────────────────────────────────
  // Render (what the user actually sees)
  // ─────────────────────────────────────────────
  return (
    <div className="app"> {/* Outermost wrapper — creates the sidebar + main grid layout */}

      {/* ── Desktop Sidebar Navigation ── */}
      {/* Visible on screens wider than 768px. Hidden on mobile (CSS handles this). */}
      <nav className="sidebar" aria-label="Main navigation">

        {/* Brand logo and app name in the top-left corner */}
        <div className="sidebar__brand">
          <span className="sidebar__logo" aria-hidden="true">⚡</span>
          <span className="sidebar__name">GigShield</span>
        </div>

        {/* Navigation links — generated from an array using .map() */}
        {/* Instead of writing each <li> manually, we loop over the array */}
        <ul className="sidebar__nav" role="list">
          {[
            { id: "dashboard", icon: "🏠", label: "Dashboard" },
            { id: "calculator", icon: "🧮", label: "Calculator" },
          ].map(({ id, icon, label }) => (
            <li key={id}> {/* key={id} is required by React when rendering lists */}
              <button
                // Dynamically add the "--active" class when this tab is selected
                className={`sidebar__link ${activeTab === id ? "sidebar__link--active" : ""}`}
                onClick={() => setActiveTab(id)} // Switch to this tab when clicked
                // aria-current tells screen readers which page is active
                aria-current={activeTab === id ? "page" : undefined}
              >
                <span className="sidebar__link-icon" aria-hidden="true">{icon}</span>
                <span className="sidebar__link-label">{label}</span>
              </button>
            </li>
          ))}
        </ul>

        {/* User info shown at the bottom of the sidebar */}
        <div className="sidebar__footer">
          <div className="sidebar__user">
            {/* Generate initials from the customer's full name */}
            {/* .split(" ") → ["Alex", "Rivera"], .map(n => n[0]) → ["A","R"], .join("") → "AR" */}
            <div className="sidebar__user-avatar">
              {customer.name.split(" ").map((n) => n[0]).join("")}
            </div>
            <div className="sidebar__user-info">
              {/* Show only the first name: .split(" ")[0] → "Alex" */}
              <p className="sidebar__user-name">{customer.name.split(" ")[0]}</p>
              <p className="sidebar__user-role">Driver</p>
            </div>
          </div>
        </div>
      </nav>

      {/* ── Mobile Bottom Navigation Bar ── */}
      {/* Hidden on desktop (CSS display:none). Shown on screens under 768px. */}
      <nav className="bottom-nav" aria-label="Mobile navigation">
        {[
          { id: "dashboard", icon: "🏠", label: "Home" },
          { id: "calculator", icon: "🧮", label: "Calculator" },
        ].map(({ id, icon, label }) => (
          <button
            key={id}
            className={`bottom-nav__item ${activeTab === id ? "bottom-nav__item--active" : ""}`}
            onClick={() => setActiveTab(id)}
            aria-current={activeTab === id ? "page" : undefined}
          >
            <span className="bottom-nav__icon" aria-hidden="true">{icon}</span>
            <span className="bottom-nav__label">{label}</span>
          </button>
        ))}
      </nav>

      {/* ── Main Content Area ── */}
      {/* This is where the active tab's content is displayed */}
      <main className="main" id="main-content">

        {/* Conditionally render the Dashboard tab */}
        {/* "condition && <Component />" means: only render this if condition is true */}
        {activeTab === "dashboard" && (
          <div className="page page--dashboard">
            {/* Pass the customer object down as a prop */}
            <CustomerHeader customer={customer} />

            {/* Pass policies and all related handlers down as props */}
            <PolicyList
              policies={policies}
              renewingPolicies={renewingPolicies}  // Which cards show a spinner
              successBanners={successBanners}       // Which cards show success message
              onRenew={renewPolicy}                 // Function for the Renew button
              onFileClaim={handleOpenClaim}         // Function for the File a Claim button
            />
          </div>
        )}

        {/* Conditionally render the Calculator tab */}
        {activeTab === "calculator" && (
          <div className="page page--calculator">
            {/* PremiumCalculator manages its own state via usePremiumCalculator hook */}
            <PremiumCalculator />
          </div>
        )}
      </main>

      {/* ── Claims Modal ── */}
      {/* Only rendered when claimModal is not null (i.e. when a claim is being filed) */}
      {/* When rendered, it appears on top of everything else as an overlay */}
      {claimModal && (
        <ClaimModal
          policyId={claimModal.policyId}       // Which policy the claim is for
          policyType={claimModal.policyType}   // Policy name shown in the modal header
          onSubmit={handleSubmitClaim}         // Called when the form is submitted
          onClose={handleCloseClaim}           // Called when modal is dismissed
        />
      )}
    </div>
  );
}
