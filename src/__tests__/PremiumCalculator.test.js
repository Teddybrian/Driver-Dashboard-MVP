// ============================================================
// PremiumCalculator.test.js — Component Interaction Tests
// ============================================================
// These tests verify the PremiumCalculator COMPONENT — meaning
// they test what the user actually sees and interacts with,
// not just the raw math (that's covered in pricingLogic.test.js).
//
// TOOLS USED:
//   render()      — mounts the component into a fake browser (jsdom)
//   screen        — finds elements on the rendered screen
//   fireEvent     — simulates user actions (clicks, typing, sliding)
// ============================================================

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import PremiumCalculator from "../components/Calculator/PremiumCalculator";

// ─────────────────────────────────────────────
// Group 1: Initial render (what the user sees on first load)
// ─────────────────────────────────────────────
describe("PremiumCalculator — renders correctly", () => {

  test("renders the calculator heading", () => {
    render(<PremiumCalculator />); // Mount the component
    // screen.getByText finds an element containing exactly this text
    expect(screen.getByText("Premium Calculator")).toBeInTheDocument();
  });

  test("shows the default total of $70.00 (age 30, Car, 0 claims)", () => {
    render(<PremiumCalculator />);
    // Default state: age=30, Car, 0 claims → $50 + $20 = $70
    expect(screen.getByText("$70.00")).toBeInTheDocument();
  });

  test("renders all three vehicle options", () => {
    render(<PremiumCalculator />);
    // All three buttons should be visible on first load
    expect(screen.getByText("Motorcycle")).toBeInTheDocument();
    expect(screen.getByText("Car")).toBeInTheDocument();
    expect(screen.getByText("Electric Scooter")).toBeInTheDocument();
  });

  test("Car is selected by default (aria-pressed=true)", () => {
    render(<PremiumCalculator />);
    // getByRole finds elements by their semantic role + accessible name
    // The "Car" button should have aria-pressed="true" by default
    const carBtn = screen.getByRole("button", { name: /car/i });
    expect(carBtn).toHaveAttribute("aria-pressed", "true");
  });
});

// ─────────────────────────────────────────────
// Group 2: Vehicle type selection
// Clicking a vehicle button should update the total immediately
// ─────────────────────────────────────────────
describe("PremiumCalculator — vehicle type changes", () => {

  test("switching to Motorcycle updates total to $60.00 (age 30, 0 claims)", () => {
    render(<PremiumCalculator />);
    // fireEvent.click simulates a real mouse click on the button
    fireEvent.click(screen.getByRole("button", { name: /motorcycle/i }));
    // After clicking: $50 base + $10 Motorcycle = $60
    expect(screen.getByText("$60.00")).toBeInTheDocument();
  });

  test("switching to Electric Scooter updates total to $45.00 (age 30, 0 claims)", () => {
    render(<PremiumCalculator />);
    fireEvent.click(screen.getByRole("button", { name: /electric scooter/i }));
    // After clicking: $50 base - $5 Scooter discount = $45
    expect(screen.getByText("$45.00")).toBeInTheDocument();
  });

  test("selected vehicle button has aria-pressed=true, others have aria-pressed=false", () => {
    render(<PremiumCalculator />);
    fireEvent.click(screen.getByRole("button", { name: /motorcycle/i }));
    // Motorcycle is now selected — should be "true"
    expect(screen.getByRole("button", { name: /motorcycle/i }))
      .toHaveAttribute("aria-pressed", "true");
    // Car is no longer selected — should be "false"
    expect(screen.getByRole("button", { name: /car/i }))
      .toHaveAttribute("aria-pressed", "false");
  });
});

// ─────────────────────────────────────────────
// Group 3: Claims history counter
// Clicking + should add $15 per click; - should subtract $15
// ─────────────────────────────────────────────
describe("PremiumCalculator — claims history counter", () => {

  test("clicking increase (+) button adds $15 to the total", () => {
    render(<PremiumCalculator />);
    // Default total is $70 (age 30, Car, 0 claims)
    fireEvent.click(screen.getByRole("button", { name: /increase claims/i }));
    // After 1 click: $70 + $15 = $85
    expect(screen.getByText("$85.00")).toBeInTheDocument();
  });

  test("decrease (-) button is disabled when claims count is 0", () => {
    render(<PremiumCalculator />);
    // Can't go below 0 claims — the button should be disabled at the start
    expect(screen.getByRole("button", { name: /decrease claims/i })).toBeDisabled();
  });

  test("adding 2 claims increases the total by $30", () => {
    render(<PremiumCalculator />);
    const increaseBtn = screen.getByRole("button", { name: /increase claims/i });
    fireEvent.click(increaseBtn); // 1st claim: +$15
    fireEvent.click(increaseBtn); // 2nd claim: +$15
    // $70 + $30 = $100
    expect(screen.getByText("$100.00")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────
// Group 4: Age slider
// Moving the slider should update the total and show/hide warnings
// ─────────────────────────────────────────────
describe("PremiumCalculator — age slider", () => {

  test("setting age to 22 shows the under-25 surcharge warning", () => {
    render(<PremiumCalculator />);
    const slider = screen.getByRole("slider"); // Finds the <input type="range">
    // fireEvent.change simulates the slider moving to value "22"
    fireEvent.change(slider, { target: { value: "22" } });
    // The warning paragraph should now be visible
    expect(screen.getByText(/under-25 surcharge applies/i)).toBeInTheDocument();
  });

  test("age 22 + Car + 0 claims gives a total of $80.00", () => {
    render(<PremiumCalculator />);
    fireEvent.change(screen.getByRole("slider"), { target: { value: "22" } });
    // $50 base + $10 age surcharge + $20 Car = $80
    expect(screen.getByText("$80.00")).toBeInTheDocument();
  });

  test("no under-25 warning shown for the default age of 30", () => {
    render(<PremiumCalculator />);
    // queryByText returns null if not found (getByText would throw an error)
    // We use it here specifically because we EXPECT the element NOT to exist
    expect(screen.queryByText(/under-25 surcharge applies/i))
      .not.toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────
// Group 5: Combined multi-input scenarios
// These tests change multiple inputs and verify the total is correct
// ─────────────────────────────────────────────
describe("PremiumCalculator — combined scenarios", () => {

  test("Under 25 + Car + 2 accidents = $110.00", () => {
    render(<PremiumCalculator />);
    // Step 1: Set age to 22 (triggers under-25 surcharge)
    fireEvent.change(screen.getByRole("slider"), { target: { value: "22" } });
    // Step 2: Car is already the default — no action needed
    // Step 3: Add 2 claims by clicking + twice
    const increaseBtn = screen.getByRole("button", { name: /increase claims/i });
    fireEvent.click(increaseBtn);
    fireEvent.click(increaseBtn);
    // $50 base + $10 age + $20 Car + $30 claims = $110
    expect(screen.getByText("$110.00")).toBeInTheDocument();
  });

  test("Over 25 + Electric Scooter + 0 accidents = $45.00", () => {
    render(<PremiumCalculator />);
    // Age defaults to 30 (over 25) — no change needed for age
    fireEvent.click(screen.getByRole("button", { name: /electric scooter/i }));
    // $50 base + $0 age + (-$5 scooter) + $0 claims = $45
    expect(screen.getByText("$45.00")).toBeInTheDocument();
  });

  test("Motorcycle + under 25 + 1 claim = $85.00", () => {
    render(<PremiumCalculator />);
    // Set age to 23
    fireEvent.change(screen.getByRole("slider"), { target: { value: "23" } });
    // Switch to Motorcycle
    fireEvent.click(screen.getByRole("button", { name: /motorcycle/i }));
    // Add 1 claim
    fireEvent.click(screen.getByRole("button", { name: /increase claims/i }));
    // $50 base + $10 age + $10 Motorcycle + $15 claim = $85
    expect(screen.getByText("$85.00")).toBeInTheDocument();
  });
});
