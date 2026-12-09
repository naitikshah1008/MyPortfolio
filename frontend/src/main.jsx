import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import App from "./App.jsx";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./index.css";
import { loadHomepageData, cacheHomepageData } from "./utils/homepage";
import { loadHomePage } from "./utils/routePreloaders";
import { enableRevealAnimations } from "./components/effects/motion";

enableRevealAnimations();

// Start the request alongside the route chunk, before React mounts the page.
if (window.location.pathname === "/") {
  loadHomePage().catch(() => {});
  loadHomepageData().then(cacheHomepageData).catch(() => {});
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: "var(--toast-bg)",
            color: "var(--toast-color)",
            border: "1px solid var(--toast-border)",
            borderRadius: "10px",
            padding: "10px 14px",
            fontSize: "14px",
            boxShadow: "0 8px 24px rgba(0, 0, 0, 0.08)",
          },
          success: {
            iconTheme: { primary: "#15803d", secondary: "#ffffff" },
          },
          error: {
            duration: 4500,
            iconTheme: { primary: "#b91c1c", secondary: "#ffffff" },
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);
