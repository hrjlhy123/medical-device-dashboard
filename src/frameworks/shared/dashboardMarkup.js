export function createDashboardMarkup() {
  return /* html */ `
    <header class="app-header">
      <dashboard-hero></dashboard-hero>
      <architecture-switcher></architecture-switcher>
    </header>

    <engineering-evidence></engineering-evidence>
    <operations-overview></operations-overview>
    <device-filter></device-filter>
    <connection-status></connection-status>
    <device-form></device-form>

    <p class="loading-state" id="loading-state">Loading devices...</p>
    <p class="error-state" id="error-state" hidden></p>

    <section class="dashboard-layout" id="dashboard-layout" hidden>
      <device-list></device-list>
      <aside class="side-panel">
        <device-detail></device-detail>
        <inspection-queue></inspection-queue>
        <activity-feed></activity-feed>
      </aside>
    </section>

    <toast-stack></toast-stack>
  `;
}
