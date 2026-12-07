import deviceDetailCss from "./DeviceDetail.css?raw";

export class DeviceDetail extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._device = null;
    this._mode = null;
  }

  set device(device) {
    this._device = device;
    this.render();
  }

  connectedCallback() {
    this.render();
  }

  render() {
    if (!this._device) {
      this.renderEmptyState();
      return;
    }

    this.className = "";

    if (this._mode !== "detail") {
      this.renderDetailShell();
    }

    this.updateContent();
  }

  renderEmptyState() {
    this.className = "empty-detail";

    if (this._mode === "empty") {
      return;
    }

    this.shadowRoot.innerHTML = /* html */ `
      <style>${deviceDetailCss}</style>
      <h2>Device details</h2>
      <p class="empty-message">Select a device from the inventory.</p>
    `;
    this._mode = "empty";
  }

  renderDetailShell() {
    this.shadowRoot.innerHTML = /* html */ `
      <style>${deviceDetailCss}</style>
      <header class="detail-heading">
        <h2></h2>
        <span class="status"></span>
      </header>
      <dl class="detail-section">
        <div><dt>Asset ID</dt><dd class="asset-code"></dd></div>
        <div><dt>Category</dt><dd class="detail-category"></dd></div>
        <div><dt>Location</dt><dd class="detail-location"></dd></div>
        <div><dt>Last inspected</dt><dd><time class="detail-inspection"></time></dd></div>
        <div><dt>Inspection</dt><dd class="inspection-badge"></dd></div>
      </dl>
      <div class="detail-actions">
        <label>
          Update status
          <select id="detail-status">
            <option value="Available">Available</option>
            <option value="In Use">In Use</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </label>
        <button type="button" class="delete-button">Delete device</button>
      </div>
    `;

    this.shadowRoot
      .querySelector("#detail-status")
      .addEventListener("change", this.handleStatusChange);

    this.shadowRoot
      .querySelector(".delete-button")
      .addEventListener("click", this.handleDelete);

    this._mode = "detail";
  }

  updateContent() {
    if (!this._device || this._mode !== "detail") {
      return;
    }

    const status = this.shadowRoot.querySelector(".status");
    const inspection = this._device.inspection;
    const inspectionBadge = this.shadowRoot.querySelector(".inspection-badge");
    const inspectionDate = this.shadowRoot.querySelector(".detail-inspection");

    this.shadowRoot.querySelector("h2").textContent = this._device.name;
    status.textContent = this._device.status;
    status.className = `status ${this._device.status.replace(" ", "-")}`;
    this.shadowRoot.querySelector(".asset-code").textContent =
      `MD-${String(this._device.id).padStart(4, "0")}`;
    this.shadowRoot.querySelector(".detail-category").textContent =
      this._device.category;
    this.shadowRoot.querySelector(".detail-location").textContent =
      this._device.location;
    inspectionDate.textContent = inspection?.ageDays == null ? "Unknown" : this._device.lastInspected;
    inspectionDate.dateTime = this._device.lastInspected;
    inspectionBadge.textContent = inspection?.ageDays == null
      ? inspection?.label || "Not evaluated"
      : `${inspection.label} · ${inspection.ageDays} days`;
    inspectionBadge.className = `inspection-badge ${inspection?.severity || "unknown"}`;
    this.shadowRoot.querySelector("#detail-status").value = this._device.status;
  }

  handleStatusChange = (event) => {
    if (!this._device) {
      return;
    }

    this.dispatchEvent(
      new CustomEvent("device-status-change", {
        bubbles: true,
        composed: true,
        detail: {
          deviceId: this._device.id,
          status: event.target.value,
        },
      }),
    );
  };

  handleDelete = () => {
    if (!this._device) {
      return;
    }

    this.dispatchEvent(
      new CustomEvent("device-delete", {
        bubbles: true,
        composed: true,
        detail: {
          deviceId: this._device.id,
        },
      }),
    );
  };
}
