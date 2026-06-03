import { getAssetPath } from "../utils/assetPath.js";

export class DeviceFilter extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: `open` })
    this._riskFilter = "All";
    this._searchText = "";
    this._sortBy = "inspectionRisk";
    this._statusFilter = "All";
  }

  set riskFilter(value) {
    this._riskFilter = String(value || "All");
    this.updateControls();
  }

  set searchText(value) {
    this._searchText = String(value || "");
    this.updateControls();
  }

  set sortBy(value) {
    this._sortBy = String(value || "inspectionRisk");
    this.updateControls();
  }

  set statusFilter(value) {
    this._statusFilter = String(value || "All");
    this.updateControls();
  }

  connectedCallback() {
    this.setAttribute("aria-label", "Device filters");
    this.render();
    this.shadowRoot.addEventListener("input", this.handleFilterChange);
    this.shadowRoot.addEventListener("change", this.handleFilterChange);
  }

  disconnectedCallback() {
    this.shadowRoot.removeEventListener("input", this.handleFilterChange);
    this.shadowRoot.removeEventListener("change", this.handleFilterChange);
  }

  handleFilterChange = () => {
    const riskSelect = this.shadowRoot.querySelector("#risk-filter");
    const searchInput = this.shadowRoot.querySelector("#device-search");
    const sortSelect = this.shadowRoot.querySelector("#sort-by");
    const statusSelect = this.shadowRoot.querySelector("#status-filter");

    this._riskFilter = riskSelect.value;
    this._searchText = searchInput.value;
    this._sortBy = sortSelect.value;
    this._statusFilter = statusSelect.value;
    this.dispatchEvent(
      new CustomEvent("device-filter-change", {
        bubbles: true,
        composed: true,
        detail: {
          riskFilter: this._riskFilter,
          searchText: this._searchText,
          sortBy: this._sortBy,
          statusFilter: this._statusFilter,
        },
      }),
    );
  };

  render() {
    this.shadowRoot.innerHTML = /* html */ `
      <link rel="stylesheet" href="${getAssetPath("src/components/DeviceFilter.css")}">
      <div class="toolbar">
        <div class="filter-field">
          <label for="device-search">Search Devices</label>
          <input
            id="device-search"
            type="text"
            placeholder="Search by name, category, or location..."
          >
        </div>

        <div class="filter-field">
          <label for="status-filter">Status Filter</label>
          <select id="status-filter">
            <option value="All">All Statuses</option>
            <option value="Available">Available</option>
            <option value="In Use">In Use</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>

        <div class="filter-field">
          <label for="risk-filter">Inspection Risk</label>
          <select id="risk-filter">
            <option value="All">All Risks</option>
            <option value="critical">Overdue</option>
            <option value="warning">Due Soon</option>
            <option value="healthy">Current</option>
          </select>
        </div>

        <div class="filter-field">
          <label for="sort-by">Sort By</label>
          <select id="sort-by">
            <option value="inspectionRisk">Inspection Risk</option>
            <option value="name">Device Name</option>
            <option value="status">Status</option>
            <option value="lastInspected">Last Inspected</option>
          </select>
        </div>
      </div>
    `;
    this.updateControls();
  }

  updateControls() {
    const riskSelect = this.shadowRoot.querySelector("#risk-filter");
    const searchInput = this.shadowRoot.querySelector("#device-search");
    const sortSelect = this.shadowRoot.querySelector("#sort-by");
    const statusSelect = this.shadowRoot.querySelector("#status-filter");

    if (riskSelect && riskSelect.value !== this._riskFilter) {
      riskSelect.value = this._riskFilter;
    }

    if (searchInput && searchInput.value !== this._searchText) {
      searchInput.value = this._searchText;
    }

    if (sortSelect && sortSelect.value !== this._sortBy) {
      sortSelect.value = this._sortBy;
    }

    if (statusSelect && statusSelect.value !== this._statusFilter) {
      statusSelect.value = this._statusFilter;
    }
  }
}
