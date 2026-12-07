export function createDashboardMarkup() {
  return /* html */ `
    <header class="project-header">
      <span class="project-name"><span class="project-mark" aria-hidden="true"></span> Frontend practice project</span>
      <architecture-switcher></architecture-switcher>
      <a class="notes-link" href="#project-notes">Project notes <span aria-hidden="true">↓</span></a>
    </header>

    <dashboard-hero></dashboard-hero>

    <dl class="inventory-summary" id="inventory-summary" aria-label="Inventory summary">
      <div><dt>Devices registered</dt><dd data-metric="total">—</dd></div>
      <div><dt>Available</dt><dd data-metric="available">—</dd></div>
      <div><dt>Inspections due soon</dt><dd data-metric="due-soon">—</dd></div>
      <div><dt>Overdue inspections</dt><dd data-metric="overdue">—</dd></div>
    </dl>

    <section class="inventory" aria-labelledby="inventory-title">
      <div class="inventory-heading">
        <h2 id="inventory-title">Inventory</h2>
        <device-form></device-form>
      </div>

      <p class="loading-state" id="loading-state" role="status">Loading devices…</p>
      <p class="error-state" id="error-state" role="alert" hidden></p>

      <div class="dashboard-layout" id="dashboard-layout" hidden>
        <div class="device-workspace">
          <device-filter></device-filter>
          <device-list></device-list>
        </div>
        <aside class="side-panel" aria-label="Equipment details and activity">
          <device-detail id="selected-device" tabindex="-1"></device-detail>
          <inspection-queue></inspection-queue>
          <connection-status></connection-status>
          <activity-feed></activity-feed>
        </aside>
        <operations-overview></operations-overview>
      </div>
    </section>

    <footer class="project-notes" id="project-notes">
      <engineering-evidence></engineering-evidence>
    </footer>
    <toast-stack></toast-stack>
  `;
}
