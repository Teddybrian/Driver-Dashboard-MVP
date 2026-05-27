// ============================================================
// CustomerHeader.js — Driver Profile & Wallet Display
// ============================================================
// Shows the driver's name, email, avatar initials, and wallet
// balance at the top of the dashboard.
// ============================================================

import React from "react";

export default function CustomerHeader({ customer }) {

  // Generate initials from the driver's full name for the avatar circle.
  // Step-by-step:
  //   "Alex Rivera"
  //   .split(" ")    → ["Alex", "Rivera"]       Split at spaces into an array
  //   .map((n) => n[0]) → ["A", "R"]            Take the first letter of each word
  //   .join("")       → "AR"                    Join the letters back with no separator
  const initials = customer.name
    .split(" ")
    .map((n) => n[0])
    .join("");

  return (
    
    <header className="customer-header">

      
      <div className="customer-header__inner">

        
        <div className="customer-header__left">

      
          <div className="customer-header__avatar" aria-hidden="true">
            {initials}
          </div>

          {/* Name and email text block */}
          <div className="customer-header__info">
            <p className="customer-header__label">Driver Profile</p>

            {/* h1 used for the driver's name */}
            <h1 className="customer-header__name">{customer.name}</h1>
            <p className="customer-header__email">{customer.email}</p>
          </div>
        </div>

        {/* ── Right Side: Wallet Balance ── */}
        <div className="customer-header__wallet">
          <p className="wallet__label">Wallet Balance</p>

          <p className="wallet__amount">
            {/* The dollar sign is wrapped in its own span so it can be styled smaller */}
            <span className="wallet__currency">$</span>

            {/* .toFixed(2) formats the number to always show 2 decimal places */}
            {customer.walletBalance.toFixed(2)}
          </p>

          <p className="wallet__sub">Available funds</p>
        </div>
      </div>
    </header>
  );
}
