// ============================================================
// Spinner.js — Loading Indicator Component
// ============================================================
// Displays an animated spinning circle to indicate that
// something is loading 
// The component accepts two optional props:
//   size  — width and height in pixels (default: 16)
//   color — stroke colour (default: "currentColor", which
//           inherits the text colour from the parent element)
// ============================================================

import React from "react";

export default function Spinner({ size = 16, color = "currentColor" }) {
  return (
    // The SVG element defines the drawing canvas
    // aria-label="Loading" makes screen readers announce "Loading" instead of ignoring it
    <svg
      className="spinner"      // CSS class in styles.css adds the spin animation
      width={size}
      height={size}
      viewBox="0 0 24 24"      // Internal coordinate system (always 24x24 units internally)
      fill="none"              // Don't fill shapes with colour — we use stroke (outline) only
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Loading"
    >
      {/* First circle: the faint background track */}
      {/* This is the grey/dim full circle you see behind the spinning arc */}
      <circle
        cx="12" cy="12"        // Centre of the circle (middle of the 24x24 canvas)
        r="10"                 // Radius: 10 units from centre to edge
        stroke={color}         // Outline colour
        strokeWidth="3"        // How thick the outline is
        strokeLinecap="round"  // Rounded ends on the arc
        strokeDasharray="31.416" // Total circumference of the circle (2 × π × 10 ≈ 62.83, half = 31.416)
        strokeDashoffset="10"  // How much of the dashed line is offset/shifted
        opacity="0.3"          // Make this circle faint (30% opacity)
      />

      {/* Second circle: the bright spinning arc */}
      {/* This arc rotates via the CSS "spin" animation defined in styles.css */}
      <circle
        cx="12" cy="12"
        r="10"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="31.416" // Same circumference
        strokeDashoffset="20"    // Different offset creates the arc gap visual effect
        // No opacity — this circle is fully opaque (bright)
      />
    </svg>
  );
}
