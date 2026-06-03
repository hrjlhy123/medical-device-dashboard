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
      { className: "app-header" },
      element("dashboard-hero"),
      element("architecture-switcher"),
    ),
    element("engineering-evidence"),
    element("operations-overview"),
    element("device-filter"),
    element("connection-status"),
    element("device-form"),
    element("p", { className: "loading-state", id: "loading-state" }, "Loading devices..."),
    element("p", { className: "error-state", hidden: true, id: "error-state" }),
    element(
      "section",
      { className: "dashboard-layout", hidden: true, id: "dashboard-layout" },
      element("device-list"),
      element(
        "aside",
        { className: "side-panel" },
        element("device-detail"),
        element("inspection-queue"),
        element("activity-feed"),
      ),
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
