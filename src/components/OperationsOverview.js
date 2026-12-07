import operationsOverviewCss from "./OperationsOverview.css?raw";

export class OperationsOverview extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._dashboard = {
      categoryDistribution: [],
      inspectionDistribution: [],
      readinessScore: 100,
      statusDistribution: [],
      total: 0,
    };
  }

  set dashboard(dashboard) {
    this._dashboard = { ...this._dashboard, ...dashboard };
    this.render();
  }

  connectedCallback() {
    this.render();
  }

  render() {
    const {
      categoryDistribution,
      inspectionDistribution,
      readinessScore,
      statusDistribution,
      total,
    } = this._dashboard;
    const readiness = total ? readinessScore + "%" : "—";

    this.shadowRoot.innerHTML = /* html */ `
      <style>${operationsOverviewCss}</style>
      <section aria-labelledby="breakdown-title">
        <h2 id="breakdown-title">Inventory breakdown</h2>
        <div class="breakdown">
          <section>
            <h3>By status</h3>
            <ul id="status"></ul>
          </section>
          <section>
            <h3>By inspection priority</h3>
            <ul id="inspection"></ul>
          </section>
          <section>
            <h3>By category</h3>
            <ul id="category"></ul>
          </section>
        </div>

        <p class="readiness">
          <strong>Demo readiness ${readiness}</strong>
          <span>Available devices minus overdue inspections, divided by the total and limited to 0–100%.</span>
        </p>
      </section>
    `;

    this.appendRows("#status", statusDistribution, total);
    this.appendRows("#inspection", inspectionDistribution, total);
    this.appendRows("#category", categoryDistribution, total);
  }

  appendRows(selector, items, total) {
    const list = this.shadowRoot.querySelector(selector);

    if (!items.length) {
      const empty = document.createElement("li");
      empty.className = "empty";
      empty.textContent = "No records yet.";
      list.append(empty);
      return;
    }

    for (const item of items) {
      const row = document.createElement("li");
      const label = document.createElement("span");
      const value = document.createElement("strong");
      const track = document.createElement("span");
      const fill = document.createElement("span");

      label.textContent = item.label;
      value.textContent = item.value;
      track.className = "track";
      track.setAttribute("aria-hidden", "true");
      fill.className = item.className || "category";
      fill.style.width = (total ? (item.value / total) * 100 : 0) + "%";

      track.append(fill);
      row.append(label, value, track);
      list.append(row);
    }
  }
}
