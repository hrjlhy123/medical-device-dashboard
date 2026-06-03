import { getAssetPath } from "../utils/assetPath.js";

let deviceDetailStyleSheetPromise = null;

function loadDeviceDetailStyleSheet() {
  if (!deviceDetailStyleSheetPromise) {
    deviceDetailStyleSheetPromise = fetch(getAssetPath("src/components/DeviceDetail.css"))
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load DeviceDetail.css");
        }

        return response.text();
      })
      .then((cssText) => {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(cssText);
        return sheet;
      });
  }

  return deviceDetailStyleSheetPromise;
}

export class DeviceDetail extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._device = null;
    this._mode = null;

    this.prepareStyles();
  }

  async prepareStyles() {
    const sheet = await loadDeviceDetailStyleSheet();

    this.shadowRoot.adoptedStyleSheets = [sheet];
    this._stylesReady = true;

    this.render();
  }

  set device(device) {
    this._device = device;
    this.render();
  }

  connectedCallback() {
    this.render();
  }

  render() {
    if (!this._stylesReady) {
      return;
    }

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
      <h2>Device Details</h2>
      <p>Select a device to view inspection and location details.</p>
    `;
    this._mode = "empty";
  }

  renderDetailShell() {
    this.shadowRoot.innerHTML = /* html */ `
      <h2></h2>
      <span class="status"></span>
      <div class="detail-section">
        <p><strong>Category:</strong> <span class="detail-category"></span></p>
        <p><strong>Location:</strong> <span class="detail-location"></span></p>
        <p><strong>Last inspected:</strong> <span class="detail-inspection"></span></p>
        <p><strong>Inspection status:</strong> <span class="inspection-badge"></span></p>
      </div>
      <div class="detail-actions">
        <label>
          Update Status
          <select id="detail-status">
            <option value="Available">Available</option>
            <option value="In Use">In Use</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </label>
        <button type="button" class="delete-button">Delete Device</button>
      </div>
      <p class="detail-note">
        This panel simulates a detailed equipment record used by internal teams
        to track device readiness, inspection history, and operational status.
      </p>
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

    this.shadowRoot.querySelector("h2").textContent = this._device.name;
    status.textContent = this._device.status;
    status.className = `status ${this._device.status.replace(" ", "-")}`;
    this.shadowRoot.querySelector(".detail-category").textContent =
      this._device.category;
    this.shadowRoot.querySelector(".detail-location").textContent =
      this._device.location;
    this.shadowRoot.querySelector(".detail-inspection").textContent =
      this._device.lastInspected;
    inspectionBadge.textContent = inspection
      ? `${inspection.label} · ${inspection.ageDays} days`
      : "Not evaluated";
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
