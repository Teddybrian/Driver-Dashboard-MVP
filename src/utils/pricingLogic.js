// ============================================================
// pricingLogic.js — Pure Premium Calculation Logic
// ============================================================
// This file contains ONLY the math for calculating insurance
// premiums. It has no React, no display code, no side effects.
// ============================================================

export const BASE_RATE = 50; // $50/month


export const VEHICLE_SURCHARGE = {
  Motorcycle: 10,        // Motorcycles are higher risk → +$10
  Car: 20,               // Cars have higher repair costs → +$20
  "Electric Scooter": -5, // Scooters are lower risk → -$5 discount
};

/**
 * Calculates the monthly insurance premium based on three driver inputs.
 *
 * @param {number} age          - The driver's age (e.g. 22, 35, 50)
 * @param {string} vehicleType  - One of: "Motorcycle", "Car", "Electric Scooter"
 * @param {number} claimsHistory - Number of past accident claims (e.g. 0, 1, 3)
 * @returns {object} An object containing each cost component and the final total
 */
export function calculatePremium(age, vehicleType, claimsHistory) {

  // AGE SURCHARGE:
  // Drivers under 25 are statistically higher risk.
  // The ternary operator "condition ? valueIfTrue : valueIfFalse"
  const ageFactor = age < 25 ? BASE_RATE * 0.2 : 0;

  // VEHICLE SURCHARGE:
  const vehicleFactor = VEHICLE_SURCHARGE[vehicleType] ?? 0;

  // CLAIMS SURCHARGE:
  const claimsFactor = Math.max(0, claimsHistory) * 15;

  // TOTAL: Add up all components to get the final monthly premium.
  const total = BASE_RATE + ageFactor + vehicleFactor + claimsFactor;

  // Return an object containing every individual piece of the calculation.
  // This lets the UI show a full breakdown (not just the total) to the user.
  return {
    baseRate: BASE_RATE,   // Always $50
    ageFactor,             // $0 or $10 depending on age
    vehicleFactor,         // -$5, +$10, or +$20 depending on vehicle
    claimsFactor,          // $15 × number of claims
    total,                 // The final number shown to the user
  };
}
