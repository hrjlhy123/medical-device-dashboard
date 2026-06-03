import deviceCardCss from "./DeviceCard.css?raw";

export class DeviceCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: `open` })
    this._device = null;
    this._selected = false;
  }

  get device() {
    return this._device;
  }

  set selected(isSelected) {
    this._selected = Boolean(isSelected);

    if (this._selected) {
      this.classList.add("selected");
    } else {
      this.classList.remove("selected");
    }

    this.setAttribute("aria-pressed", String(this._selected));
  }

  update({ device, selected }) {
    this._device = device;
    this.renderShell();
    this.updateContent();
    this.selected = selected;
  }

  connectedCallback() {
    this.setAttribute("role", "button");
    this.tabIndex = 0;

    if (this._device) {
      this.renderShell();
      this.updateContent();
      this.selected = this._selected;
    }
  }

  renderShell() {
    if (this._hasRenderedShell) {
      return;
    }

    this.shadowRoot.innerHTML = /* html */ `
      <style>${deviceCardCss}</style>

      <article class="card">
        <div class="card-header">
          <h2></h2>
          <span class="status"></span>
        </div>
        <p class="category"></p>
        <div class="asset-strip">
          <span class="asset-code"></span>
          <span>Clinical Ops</span>
        </div>
        <div class="device-meta">
          <p><strong>Location:</strong> <span class="device-location"></span></p>
          <p><strong>Last inspected:</strong> <span class="device-inspection"></span></p>
          <p><strong>Inspection:</strong> <span class="inspection-badge"></span></p>
        </div>
      </article>
    `;

    this._hasRenderedShell = true;
  }

  updateContent() {
    if (!this._device || !this._hasRenderedShell) {
      return;
    }

    const statusElement = this.shadowRoot.querySelector(".status");

    this.shadowRoot.querySelector("h2").textContent = this._device.name;
    statusElement.textContent = this._device.status;
    statusElement.className = `status ${this._device.status.replace(" ", "-")}`;
    this.shadowRoot.querySelector(".category").textContent = this._device.category;
    this.shadowRoot.querySelector(".asset-code").textContent =
      `MD-${String(this._device.id).padStart(4, "0")}`;
    this.shadowRoot.querySelector(".device-location").textContent =
      this._device.location;
    this.shadowRoot.querySelector(".device-inspection").textContent =
      this._device.lastInspected;

    const inspectionBadge = this.shadowRoot.querySelector(".inspection-badge");
    const inspection = this._device.inspection;

    inspectionBadge.textContent = inspection
      ? `${inspection.label} · ${inspection.ageDays} days`
      : "Not evaluated";
    inspectionBadge.className = `inspection-badge ${inspection?.severity || "unknown"}`;
  }
}
