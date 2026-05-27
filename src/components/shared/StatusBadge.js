// ============================================================
// StatusBadge.js — Reusable Status Indicator Component
// ============================================================
// Displays a coloured pill/badge showing a policy's status.
//   ACTIVE       → Green badge
//   PENDING      → Yellow badge
//   LAPSED       → Red badge
//   UNDER_REVIEW → Blue badge
// ============================================================

import React from "react";


const STATUS_CONFIG = {
  ACTIVE: {
    label: "Active",               // Text shown inside the badge
    className: "badge badge--active", // CSS classes (green styling in styles.css)
  },
  PENDING: {
    label: "Pending",
    className: "badge badge--pending", // Yellow styling
  },
  LAPSED: {
    label: "Lapsed",
    className: "badge badge--lapsed",  // Red styling
  },
  UNDER_REVIEW: {
    label: "Under Review",
    className: "badge badge--review",  // Blue styling
  },
};

// The component receives one prop: the status string (e.g. "ACTIVE")
export default function StatusBadge({ status }) {

  // Look up the config for this status.
  const config = STATUS_CONFIG[status] || {
    label: status,                   // Show the raw status string as-is
    className: "badge badge--default", // Neutral grey styling
  };

  // Render a <span> with the correct CSS class and label text
  return <span className={config.className}>{config.label}</span>;
}
