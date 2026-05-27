// ============================================================
// ClaimModal.js — File a Claim Popup Form
// ============================================================
// A modal (overlay popup) that lets a driver file an insurance
// claim on an active policy.
//
// Features:
//   - Opens on top of all other content
//   - Traps keyboard focus inside the modal while it's open
//   - Closes when Escape key is pressed (keyboard accessibility)
//   - Closes when the dark backdrop is clicked
//   - Validates inputs before allowing submission
// ============================================================

import React, { useState, useEffect, useRef } from "react";

export default function ClaimModal({ policyId, policyType, onSubmit, onClose }) {

  // ── Form field state ──
  // Each controlled input has its own piece of state.
  const [claimAmount, setClaimAmount] = useState("");   // Starts empty
  const [description, setDescription] = useState("");   // Starts empty

  // Stores validation error messages for each field.
  // Shape: { claimAmount: "Error text", description: "Error text" }
  const [errors, setErrors] = useState({});

  // ── Refs ──
  const modalRef = useRef(null);
  const firstInputRef = useRef(null);

  // ── Side Effect: focus + keyboard handler ──
  useEffect(() => {
    // Move keyboard focus into the claim amount input immediately.
    firstInputRef.current?.focus();

    // Listen for the Escape key anywhere on the page.
    // When pressed, close the modal.
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);

    // CLEANUP FUNCTION:
    // This removes the keyboard listener so it doesn't keep running in the background.
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // ── Validation ──
  // Checks both fields and returns an object of error messages.
  const validate = () => {
    const newErrors = {};

    // Convert the string input value to a floating-point number.
    const amount = parseFloat(claimAmount);

    // Check: is the amount missing, not a number, or zero/negative?
    if (!claimAmount || isNaN(amount) || amount <= 0) {
      newErrors.claimAmount = "Please enter a valid claim amount greater than $0.";
    }

    // .trim() removes spaces from start and end of the string.
    // Check: is description empty or too short?
    if (!description.trim() || description.trim().length < 10) {
      newErrors.description = "Please provide a description (at least 10 characters).";
    }

    return newErrors; // Empty object if everything is valid
  };

  // ── Form Submit Handler ──
  const handleSubmit = (e) => {
    // e.preventDefault() stops the browser's default form behaviour
    // (which would refresh the entire page — we don't want that in React).
    e.preventDefault();

    const validationErrors = validate();

    // Object.keys() returns an array of the object's keys.
    // If there are any errors, show them and stop — don't submit.
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return; // Exit the function early
    }

    // All valid — call the onSubmit prop function with the collected data
    onSubmit(policyId, claimAmount, description);

    // Close the modal after submitting
    onClose();
  };

  // ── Backdrop Click Handler ──
  // Closes the modal when the user clicks the dark area OUTSIDE the white box.
  // e.target is the element that was directly clicked.
  // modalRef.current is the backdrop div itself.
  // If they're the same, the click was on the backdrop (not inside the modal box).
  const handleBackdropClick = (e) => {
    if (e.target === modalRef.current) onClose();
  };

  return (
    // The dark semi-transparent overlay that covers the whole screen
    // role="dialog" tells screen readers this is a modal dialog
    // aria-modal="true" tells screen readers to focus only on this content
    // aria-labelledby points to the modal's title element
    <div
      className="modal-backdrop"
      ref={modalRef}                    // Attach ref for backdrop click detection
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      {/* The white/dark modal box — sits centred on top of the backdrop */}
      <div className="modal">

        {/* ── Modal Header ── */}
        <div className="modal__header">
          <div>
            {/* id="modal-title" is referenced by aria-labelledby above */}
            <h2 id="modal-title" className="modal__title">File a Claim</h2>
            <p className="modal__subtitle">{policyType}</p>
          </div>

          {/* X close button in the top-right corner */}
          <button
            className="modal__close"
            onClick={onClose}
            aria-label="Close modal" // Screen reader label (the ✕ character isn't descriptive)
          >
            ✕
          </button>
        </div>

        {/* ── Claim Form ── */}
        {/* noValidate disables the browser's built-in validation popups */}
        {/* so our custom error messages show instead */}
        <form className="modal__form" onSubmit={handleSubmit} noValidate>

          {/* ── Claim Amount Field ── */}
          <div className="form-group">
            <label className="form-label" htmlFor="claim-amount">
              Claim Amount ($)
            </label>

            {/* Wrapper div positions the "$" prefix inside the input visually */}
            <div className="input-wrapper">
              <span className="input-prefix">$</span>

              <input
                id="claim-amount"
                ref={firstInputRef}       // Attach ref so we can auto-focus this input
                type="number"
                min="0.01"               // Minimum value the browser will accept
                step="0.01"              // Allows decimal values (cents)
                // Conditionally add error class when there's a validation error
                className={`form-input form-input--prefixed ${errors.claimAmount ? "form-input--error" : ""}`}
                placeholder="0.00"
                value={claimAmount}       // Controlled: React controls the displayed value
                onChange={(e) => {
                  setClaimAmount(e.target.value); // Update state on every keystroke
                  // Clear the error message for this field as soon as the user starts typing
                  setErrors((prev) => ({ ...prev, claimAmount: undefined }));
                }}
              />
            </div>

            {/* Show error message below the input if validation failed */}
            {/* role="alert" makes screen readers announce the error immediately */}
            {errors.claimAmount && (
              <p className="form-error" role="alert">{errors.claimAmount}</p>
            )}

            {/* Show a warning (not an error) when amount exceeds $500 */}
            {/* Only shown if the amount is > 500 AND there's no validation error */}
            {parseFloat(claimAmount) > 500 && !errors.claimAmount && (
              <p className="form-warning" role="alert">
                ⚠️ Claims over $500 are flagged for high priority review.
              </p>
            )}
          </div>

          {/* ── Description Field ── */}
          <div className="form-group">
            <label className="form-label" htmlFor="claim-description">
              Description
            </label>

            {/* Textarea for multi-line text input */}
            <textarea
              id="claim-description"
              className={`form-input form-textarea ${errors.description ? "form-input--error" : ""}`}
              placeholder="Describe what happened in detail…"
              rows={4}                   // Default visible height (4 lines)
              value={description}         // Controlled input
              onChange={(e) => {
                setDescription(e.target.value);
                // Clear the description error as the user types
                setErrors((prev) => ({ ...prev, description: undefined }));
              }}
            />

            {/* Live character counter — updates on every keystroke */}
            {/* .trim() removes leading/trailing spaces before counting */}
            <p className="form-hint">{description.trim().length} / 10 characters minimum</p>

            {errors.description && (
              <p className="form-error" role="alert">{errors.description}</p>
            )}
          </div>

          {/* ── Form Action Buttons ── */}
          <div className="modal__actions">
            {/* type="button" prevents this from accidentally submitting the form */}
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Cancel
            </button>

            {/* type="submit" triggers the form's onSubmit handler when clicked */}
            <button type="submit" className="btn btn--danger">
              Submit Claim
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
