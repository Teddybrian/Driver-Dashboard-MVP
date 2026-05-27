// ============================================================
// index.js — Application Entry Point
// ============================================================

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App"; // Import the root App component (the whole app lives inside App)

// Find the <div id="root"> element in public/index.html
// and tell React to take control of it.
const root = ReactDOM.createRoot(document.getElementById("root"));

// Render the App component inside the root div.
// React.StrictMode to warn you about potential bugs
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
