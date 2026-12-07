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

      <div class="row">
        <div class="identity">
          <div class="device">
            <span class="device-name"></span>
            <span class="category"></span>
          </div>
          <span class="device-location"></span>
        </div>
        <div class="state">
          <span class="status"></span>
          <div class="inspection">
            <span class="inspection-badge"></span>
            <time class="device-inspection"></time>
          </div>
        </div>
      </div>
    `;

    this._hasRenderedShell = true;
  }

  updateContent() {
    if (!this._device || !this._hasRenderedShell) {
      return;
    }

    const { name, status, category, location, lastInspected, inspection } = this._device;
    const statusElement = this.shadowRoot.querySelector(".status");
    const inspectionDate = this.shadowRoot.querySelector(".device-inspection");
    const inspectionBadge = this.shadowRoot.querySelector(".inspection-badge");
    const inspectionLabel = inspection?.label || "Not evaluated";

    this.shadowRoot.querySelector(".device-name").textContent = name;
    this.shadowRoot.querySelector(".category").textContent = category;
    this.shadowRoot.querySelector(".device-location").textContent = location;
    statusElement.textContent = status;
    statusElement.className = `status ${status.replace(" ", "-")}`;
    inspectionDate.textContent = lastInspected;
    inspectionDate.dateTime = lastInspected;
    inspectionBadge.textContent = inspectionLabel;
    inspectionBadge.className = `inspection-badge ${inspection?.severity || "unknown"}`;

    this.setAttribute(
      "aria-label",
      `${name}, ${category}. Location: ${location}. Status: ${status}. Inspection: ${inspectionLabel}. Last inspected: ${lastInspected}.`,
    );
  }
}
