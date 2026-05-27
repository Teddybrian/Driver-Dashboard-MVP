// ============================================================
// PremiumCalculator.js — Real-Time Insurance Price Calculator
// ============================================================
// An interactive form where drivers can estimate their monthly
// insurance cost before purchasing a policy.
//
// Three inputs affect the price:
//   1. Age (slider, 18–70)
//   2. Vehicle Type (toggle buttons)
//   3. Past Claims (counter with + / - buttons)
// ============================================================

import React from "react";
import { usePremiumCalculator } from "../../hooks/useAppState";

export default function PremiumCalculator() {

  // Pull current values and setter functions from the custom hook.
  // Destructuring unpacks exactly what we need from the hook's return value.
  const {
    age, setAge,                    // Current age value + function to update it
    vehicleType, setVehicleType,    // Current vehicle selection + updater
    claimsHistory, setClaimsHistory,// Current claim count + updater
    totalPremium,                   // The final calculated monthly cost
    BASE_RATE,                      // $50 base rate (shown in breakdown)
    ageFactor,                      // Age surcharge amount (0 or $10)
    vehicleFactor,                  // Vehicle adjustment (-$5, +$10, or +$20)
    claimsFactor,                   // Claims surcharge ($15 × number of claims)
  } = usePremiumCalculator();

  // The list of vehicle options to display as toggle buttons.
  // Stored as an array so .map() can generate all three buttons automatically.
  const vehicleOptions = ["Motorcycle", "Car", "Electric Scooter"];

  // Labels showing the price impact of each vehicle type.
  // Used as display text on each vehicle button.
  const vehicleLabel = {
    Motorcycle: "+$10",
    Car: "+$20",
    "Electric Scooter": "−$5",
  };

  return (
    <section className="calculator">

      {/* ── Section Header ── */}
      <div className="calculator__header">
        <h2 className="calculator__title">Premium Calculator</h2>
        <p className="calculator__subtitle">Estimate your monthly insurance cost</p>
      </div>

      {/* ── Two-column layout: Inputs (left) | Breakdown (right) ── */}
      {/* On mobile this stacks vertically (CSS handles the switch) */}
      <div className="calculator__body">

        {/* ════════════════════════════════════
            LEFT COLUMN — Input Controls
            ════════════════════════════════════ */}
        <div className="calculator__inputs">

          {/* ── Input 1: Age Slider ── */}
          <div className="form-group">
            {/* The label shows the current age value live as the slider moves */}
            <label className="form-label" htmlFor="calc-age">
              Your Age
              <span className="form-label__value">{age} yrs</span>
            </label>

            {/* type="range" creates a draggable slider input */}
            {/* min/max define the allowed range */}
            {/* value={age} makes this a controlled input (React owns the value) */}
            {/* onChange fires every time the slider moves, even slightly */}
            <input
              id="calc-age"
              type="range"
              min="18"
              max="70"
              value={age}
              // Number() converts the string "22" from the slider to the integer 22
              onChange={(e) => setAge(Number(e.target.value))}
              className="range-slider"
              // aria attributes help screen readers announce the slider value
              aria-valuemin={18}
              aria-valuemax={70}
              aria-valuenow={age}
            />

            {/* Labels showing the min and max values at each end of the slider */}
            <div className="range-labels">
              <span>18</span>
              <span>70</span>
            </div>

            {/* Under-25 warning — only visible when age drops below 25 */}
            {age < 25 && (
              <p className="form-warning">⚠️ Under-25 surcharge applies (+20% base rate)</p>
            )}
          </div>

          {/* ── Input 2: Vehicle Type Toggle Buttons ── */}
          <div className="form-group">
            <label className="form-label" htmlFor="calc-vehicle">Vehicle Type</label>

            {/* Container for the three vehicle buttons */}
            <div className="vehicle-selector">

              {/* Generate one button per vehicle using .map() */}
              {/* This is cleaner than writing three separate <button> elements */}
              {vehicleOptions.map((v) => (
                <button
                  key={v}          // Required by React for list-rendered elements
                  type="button"    // Prevent accidental form submission
                  // Highlight the selected vehicle with an extra CSS class
                  className={`vehicle-option ${vehicleType === v ? "vehicle-option--selected" : ""}`}
                  onClick={() => setVehicleType(v)} // Update state when clicked
                  // aria-pressed communicates the toggle state to screen readers
                  // "true" = selected, "false" = not selected
                  aria-pressed={vehicleType === v}
                >
                  {/* Vehicle emoji icon — chosen using nested ternary operators */}
                  {/* "Is it Motorcycle? → 🏍️ : Is it Car? → 🚗 : otherwise → 🛴" */}
                  <span className="vehicle-option__icon">
                    {v === "Motorcycle" ? "🏍️" : v === "Car" ? "🚗" : "🛴"}
                  </span>

                  <span className="vehicle-option__label">{v}</span>

                  {/* Price impact label from the vehicleLabel lookup table */}
                  <span className="vehicle-option__surcharge">{vehicleLabel[v]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* ── Input 3: Past Claims Counter ── */}
          <div className="form-group">
            <label className="form-label" htmlFor="calc-claims">
              Past Claims
              <span className="form-label__hint">Each adds +$15/month</span>
            </label>

            {/* Custom counter with − and + buttons flanking a number input */}
            <div className="claims-counter">

              {/* Decrease button */}
              <button
                type="button"
                className="counter-btn"
                // Math.max(0, ...) prevents going below 0 — can't have negative claims
                onClick={() => setClaimsHistory(Math.max(0, claimsHistory - 1))}
                // Disable the minus button when already at 0 (can't go lower)
                disabled={claimsHistory === 0}
                aria-label="Decrease claims"
              >
                −
              </button>

              {/* Number input — allows direct keyboard entry as well as clicking +/- */}
              <input
                id="calc-claims"
                type="number"
                min="0"
                max="20"
                value={claimsHistory}   // Controlled input
                onChange={(e) =>
                  // parseInt converts the string to an integer
                  // "|| 0" handles the case where the user clears the field (NaN → 0)
                  // Math.max(0, ...) prevents negative values if typed manually
                  setClaimsHistory(Math.max(0, parseInt(e.target.value) || 0))
                }
                className="counter-input"
                aria-label="Number of past claims"
              />

              {/* Increase button */}
              <button
                type="button"
                className="counter-btn"
                onClick={() => setClaimsHistory(claimsHistory + 1)}
                aria-label="Increase claims"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════
            RIGHT COLUMN — Pricing Breakdown
            ════════════════════════════════════ */}
        <div className="calculator__result">
          <div className="breakdown">
            <h3 className="breakdown__title">Pricing Breakdown</h3>

            {/* Individual cost rows — each shows a label and its dollar amount */}
            <div className="breakdown__rows">

              {/* Base rate row — always shown */}
              <div className="breakdown__row">
                <span>Base rate</span>
                {/* .toFixed(2) ensures "50" displays as "50.00" */}
                <span>${BASE_RATE.toFixed(2)}</span>
              </div>

              {/* Age surcharge row — only shown when ageFactor > 0 (i.e. under 25) */}
              {ageFactor > 0 && (
                <div className="breakdown__row breakdown__row--surcharge">
                  <span>Under-25 surcharge</span>
                  <span>+${ageFactor.toFixed(2)}</span>
                </div>
              )}

              {/* Vehicle row — always shown, but styled differently for discount vs surcharge */}
              {/* Ternary chooses "surcharge" (orange/red) or "discount" (green) CSS class */}
              <div className={`breakdown__row ${vehicleFactor >= 0 ? "breakdown__row--surcharge" : "breakdown__row--discount"}`}>
                <span>{vehicleType} ({vehicleLabel[vehicleType]})</span>
                {/* Show "+" prefix only for positive amounts (surcharges) */}
                <span>{vehicleFactor >= 0 ? "+" : ""}${vehicleFactor.toFixed(2)}</span>
              </div>

              {/* Claims surcharge row — only shown when there are past claims */}
              {claimsFactor > 0 && (
                <div className="breakdown__row breakdown__row--surcharge">
                  <span>{claimsHistory} past claim(s)</span>
                  <span>+${claimsFactor.toFixed(2)}</span>
                </div>
              )}
            </div>

            {/* Total row — the big number shown at the bottom */}
            {/* This value recalculates instantly whenever any input changes */}
            <div className="breakdown__total">
              <span>Monthly Total</span>
              <span className="breakdown__total-amount">${totalPremium.toFixed(2)}</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
