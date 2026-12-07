import inspectionQueueCss from "./InspectionQueue.css?raw";

const visibleLimit = 6;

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
    const countLabel = this._items.length > visibleLimit
      ? `${visibleLimit} of ${this._items.length} shown`
      : `${this._items.length} flagged`;

    this.shadowRoot.innerHTML = /* html */ `
      <style>${inspectionQueueCss}</style>
      <section class="queue" aria-labelledby="queue-title">
        <header class="panel-header">
          <h2 id="queue-title">Inspection queue</h2>
          <span>${countLabel}</span>
        </header>
        <ol class="queue-list" role="list"></ol>
      </section>
    `;

    const list = this.shadowRoot.querySelector(".queue-list");

    if (this._items.length === 0) {
      list.innerHTML = `<li class="empty">No devices need inspection review.</li>`;
      return;
    }

    this._items.slice(0, visibleLimit).forEach((device) => {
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
      const { ageDays } = device.inspection;
      const inspectionAge = ageDays === null
        ? "No inspection date"
        : `${ageDays} ${ageDays === 1 ? "day" : "days"} since inspection`;
      item.querySelector("p").textContent = `${device.location} · ${inspectionAge}`;
      list.append(item);
    });
  }
}
