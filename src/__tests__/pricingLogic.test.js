// ============================================================
// pricingLogic.test.js — Unit Tests for Premium Calculation
// ============================================================
// These tests verify the PURE MATH in pricingLogic.js.
// ============================================================

import { calculatePremium, BASE_RATE, VEHICLE_SURCHARGE } from "../utils/pricingLogic";

// ─────────────────────────────────────────────
// Group 1: Base rate sanity checks
// ─────────────────────────────────────────────
describe("calculatePremium — base rate", () => {

  test("returns $70 for a standard 30-year-old Car driver with no claims", () => {
    const { total } = calculatePremium(30, "Car", 0);
    // Math: $50 base + $20 Car + $0 claims = $70
    expect(total).toBe(70);
  });

  test("BASE_RATE constant is $50", () => {
    // Verify the exported constant hasn't been accidentally changed
    expect(BASE_RATE).toBe(50);
  });
});

// ─────────────────────────────────────────────
// Group 2: Required scenario — Under 25 + Car + 2 accidents
// Expected breakdown: $50 base + $10 age surcharge + $20 Car + $30 claims = $110
// ─────────────────────────────────────────────
describe("calculatePremium — Under 25 + Car + 2 accidents", () => {


  let result;
  beforeEach(() => {
    result = calculatePremium(22, "Car", 2);
  });

  test("total premium is $110", () => {
    expect(result.total).toBe(110);
  });

  test("age factor is $10 (20% of the $50 base rate)", () => {
    // 22 < 25, so ageFactor = 50 * 0.2 = 10
    expect(result.ageFactor).toBe(10);
  });

  test("vehicle factor is +$20 for Car", () => {
    expect(result.vehicleFactor).toBe(20);
  });

  test("claims factor is $30 for 2 accidents (2 × $15)", () => {
    expect(result.claimsFactor).toBe(30);
  });
});

// ─────────────────────────────────────────────
// Group 3: Required scenario — Over 25 + Electric Scooter + 0 accidents
// Expected: $50 base + $0 age + (-$5 scooter discount) + $0 claims = $45
// ─────────────────────────────────────────────
describe("calculatePremium — Over 25 + Electric Scooter + 0 accidents", () => {

  let result;
  beforeEach(() => {
    result = calculatePremium(35, "Electric Scooter", 0);
  });

  test("total premium is $45", () => {
    expect(result.total).toBe(45);
  });

  test("no age surcharge for drivers aged 25 and over", () => {
    // 35 >= 25, so ageFactor should be 0
    expect(result.ageFactor).toBe(0);
  });

  test("electric scooter gives a -$5 discount", () => {
    // Scooters are lower risk — they get a price reduction
    expect(result.vehicleFactor).toBe(-5);
  });

  test("zero claims means zero claims surcharge", () => {
    expect(result.claimsFactor).toBe(0);
  });
});

// ─────────────────────────────────────────────
// Group 4: Required scenario — Motorcycle + varying claim history
// Tests the same vehicle with different claim counts to verify
// each claim correctly adds $15 to the total.
// ─────────────────────────────────────────────
describe("calculatePremium — Motorcycle + varying claim history", () => {

  test("Motorcycle + 0 claims (age 30) = $60", () => {
    // $50 base + $10 Motorcycle + $0 claims = $60
    const { total } = calculatePremium(30, "Motorcycle", 0);
    expect(total).toBe(60);
  });

  test("Motorcycle + 1 claim (age 30) = $75", () => {
    // $50 base + $10 Motorcycle + $15 (1 claim) = $75
    const { total } = calculatePremium(30, "Motorcycle", 1);
    expect(total).toBe(75);
  });

  test("Motorcycle + 3 claims (age 30) = $105", () => {
    // $50 base + $10 Motorcycle + $45 (3 × $15) = $105
    const { total } = calculatePremium(30, "Motorcycle", 3);
    expect(total).toBe(105);
  });

  test("Motorcycle + 5 claims (age 30) = $135", () => {
    // $50 base + $10 Motorcycle + $75 (5 × $15) = $135
    const { total } = calculatePremium(30, "Motorcycle", 5);
    expect(total).toBe(135);
  });

  test("Motorcycle + under-25 + 2 claims = $100", () => {
    // $50 base + $10 age surcharge + $10 Motorcycle + $30 (2 × $15) = $100
    const { total } = calculatePremium(20, "Motorcycle", 2);
    expect(total).toBe(100);
  });
});

// ─────────────────────────────────────────────
// Group 5: Edge Cases
// These test boundary conditions and unusual inputs
// to make sure the code handles them without crashing.
// ─────────────────────────────────────────────
describe("calculatePremium — edge cases", () => {

  test("age exactly 25 does NOT trigger the under-25 surcharge", () => {
    // The rule is age < 25 (strictly less than), so 25 should NOT add a surcharge
    const { ageFactor } = calculatePremium(25, "Car", 0);
    expect(ageFactor).toBe(0);
  });

  test("age 24 DOES trigger the under-25 surcharge", () => {
    // 24 < 25 is true, so the surcharge applies
    const { ageFactor } = calculatePremium(24, "Car", 0);
    expect(ageFactor).toBe(10);
  });

  test("negative claims history is treated as zero (clamped)", () => {
    // Math.max(0, -3) = 0 — you can't have negative accidents
    const { claimsFactor } = calculatePremium(30, "Car", -3);
    expect(claimsFactor).toBe(0);
  });

  test("unknown vehicle type defaults to $0 surcharge", () => {
    // "Bicycle" isn't in VEHICLE_SURCHARGE, so the ?? operator returns 0
    const { vehicleFactor } = calculatePremium(30, "Bicycle", 0);
    expect(vehicleFactor).toBe(0);
  });

  test("VEHICLE_SURCHARGE lookup table has correct values", () => {
    // Verify the source-of-truth constants match the business rules
    expect(VEHICLE_SURCHARGE["Motorcycle"]).toBe(10);
    expect(VEHICLE_SURCHARGE["Car"]).toBe(20);
    expect(VEHICLE_SURCHARGE["Electric Scooter"]).toBe(-5);
  });
});
