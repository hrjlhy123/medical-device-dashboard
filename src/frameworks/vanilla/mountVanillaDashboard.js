import { createDashboardApp } from "../../app/createDashboardApp.js";
import { createDashboardMarkup } from "../shared/dashboardMarkup.js";

export async function mountVanillaDashboard(root, { mode = "vanilla" } = {}) {
  root.innerHTML = createDashboardMarkup();

  const app = createDashboardApp({
    architectureMode: mode,
    root,
  });

  await app.start();

  return () => {
    app.stop();
    root.replaceChildren();
  };
}
