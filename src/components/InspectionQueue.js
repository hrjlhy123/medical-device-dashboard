import { getAssetPath } from "../utils/assetPath.js";

export class InspectionQueue extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._items = [];
  }

  set items(items) {
    this._items = Array.isArray(items) ? items : [];
    this.render();
  }

  connectedCallback() {
    this.render();
  }

  render() {
    this.shadowRoot.innerHTML = /* html */ `
      <link rel="stylesheet" href="${getAssetPath("src/components/InspectionQueue.css")}">
      <section class="queue" aria-label="Inspection queue">
        <div class="panel-header">
          <div>
            <p class="eyebrow">Quality</p>
            <h2>Inspection Queue</h2>
          </div>
          <span>${this._items.length}</span>
        </div>
        <ol class="queue-list"></ol>
      </section>
    `;

    const list = this.shadowRoot.querySelector(".queue-list");

    if (this._items.length === 0) {
      list.innerHTML = `<li class="empty">No inspection exceptions.</li>`;
      return;
    }

    this._items.slice(0, 6).forEach((device) => {
      const item = document.createElement("li");
      item.className = `queue-item ${device.inspection.severity}`;
      item.innerHTML = /* html */ `
        <div>
          <strong></strong>
          <span></span>
        </div>
        <p></p>
      `;

      item.querySelector("strong").textContent = device.name;
      item.querySelector("span").textContent = device.inspection.label;
      item.querySelector("p").textContent =
        `${device.location} · ${device.inspection.ageDays} days since inspection`;
      list.append(item);
    });
  }
}
