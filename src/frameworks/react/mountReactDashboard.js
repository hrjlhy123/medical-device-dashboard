import React, { useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { createDashboardApp } from "../../app/createDashboardApp.js";

const element = React.createElement;

function DashboardShell({ shellRef }) {
  return element(
    "div",
    { ref: shellRef },
    element(
      "header",
      { className: "project-header" },
      element(
        "span",
        { className: "project-name" },
        element("span", { className: "project-mark", "aria-hidden": true }),
        " Frontend practice project",
      ),
      element("architecture-switcher"),
      element(
        "a",
        { className: "notes-link", href: "#project-notes" },
        "Project notes ",
        element("span", { "aria-hidden": true }, "↓"),
      ),
    ),
    element("dashboard-hero"),
    element(
      "dl",
      { className: "inventory-summary", id: "inventory-summary", "aria-label": "Inventory summary" },
      element("div", null, element("dt", null, "Devices registered"), element("dd", { "data-metric": "total" }, "—")),
      element("div", null, element("dt", null, "Available"), element("dd", { "data-metric": "available" }, "—")),
      element("div", null, element("dt", null, "Inspections due soon"), element("dd", { "data-metric": "due-soon" }, "—")),
      element("div", null, element("dt", null, "Overdue inspections"), element("dd", { "data-metric": "overdue" }, "—")),
    ),
    element(
      "section",
      { className: "inventory", "aria-labelledby": "inventory-title" },
      element(
        "div",
        { className: "inventory-heading" },
        element("h2", { id: "inventory-title" }, "Inventory"),
        element("device-form"),
      ),
      element("p", { className: "loading-state", id: "loading-state", role: "status" }, "Loading devices…"),
      element("p", { className: "error-state", hidden: true, id: "error-state", role: "alert" }),
      element(
        "div",
        { className: "dashboard-layout", hidden: true, id: "dashboard-layout" },
        element(
          "div",
          { className: "device-workspace" },
          element("device-filter"),
          element("device-list"),
        ),
        element(
          "aside",
          { className: "side-panel", "aria-label": "Equipment details and activity" },
          element("device-detail", { id: "selected-device", tabIndex: -1 }),
          element("inspection-queue"),
          element("connection-status"),
          element("activity-feed"),
        ),
        element("operations-overview"),
      ),
    ),
    element(
      "footer",
      { className: "project-notes", id: "project-notes" },
      element("engineering-evidence"),
    ),
    element("toast-stack"),
  );
}

function ReactDashboard({ mode }) {
  const shellRef = useRef(null);

  useEffect(() => {
    if (!shellRef.current) {
      return undefined;
    }

    const app = createDashboardApp({
      architectureMode: mode,
      root: shellRef.current,
    });

    app.start();

    return () => {
      app.stop();
    };
  }, [mode]);

  return element(DashboardShell, { shellRef });
}

export async function mountReactDashboard(root, { mode = "react" } = {}) {
  const reactRoot = createRoot(root);
  reactRoot.render(React.createElement(ReactDashboard, { mode }));

  return () => {
    reactRoot.unmount();
    root.replaceChildren();
  };
}
