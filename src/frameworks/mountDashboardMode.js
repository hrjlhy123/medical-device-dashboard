import { getArchitectureMode } from "../architectures/architectureRegistry.js";

const mountLoaders = {
  angular: async () =>
    (await import("./angular/mountAngularDashboard.js")).mountAngularDashboard,
  react: async () =>
    (await import("./react/mountReactDashboard.js")).mountReactDashboard,
  vanilla: async () =>
    (await import("./vanilla/mountVanillaDashboard.js")).mountVanillaDashboard,
  vue: async () => (await import("./vue/mountVueDashboard.js")).mountVueDashboard,
};

export async function mountDashboardMode(root, requestedMode) {
  const mode = getArchitectureMode(requestedMode).id;
  const mount = await mountLoaders[mode]();

  return mount(root, { mode });
}
