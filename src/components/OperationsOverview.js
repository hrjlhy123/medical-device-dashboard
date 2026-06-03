import { getAssetPath } from "../utils/assetPath.js";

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

  set insights(insights) {
    this.dashboard = {
      ...this._dashboard,
      insights,
    };
  }

  set dashboard(dashboard) {
    this._dashboard = {
      ...this._dashboard,
      ...(dashboard || {}),
    };
    this.render();
  }

  connectedCallback() {
    this.render();
  }

  render() {
    this.shadowRoot.innerHTML = /* html */ `
      <link rel="stylesheet" href="${getAssetPath("src/components/OperationsOverview.css")}">
      <section class="overview" aria-label="Operational overview">
        <div class="section-header">
          <div>
            <p class="eyebrow">Operational Analytics</p>
            <h2>Inventory Health</h2>
          </div>
          <span class="dataset-label">Local demo stream</span>
        </div>

        <div class="chart-grid">
          <article class="chart-card readiness-card">
            <div class="gauge" style="--score-percent: ${this._dashboard.readinessScore}%">
              <span>${this._dashboard.readinessScore}%</span>
            </div>
            <div>
              <h3>Readiness Gauge</h3>
              <p>Availability adjusted by inspection risk.</p>
            </div>
          </article>

          <article class="chart-card status-card">
            <div class="chart-title">
              <h3>Status Mix</h3>
              <span>${this._dashboard.total} devices</span>
            </div>
            <div class="donut-layout">
              <div
                class="donut"
                style="background: ${this.createConicGradient(this._dashboard.statusDistribution)}"
                aria-label="Device status mix"
              ></div>
              <ul class="legend">
                ${this.createLegendItems(this._dashboard.statusDistribution)}
              </ul>
            </div>
          </article>

          <article class="chart-card risk-card">
            <div class="chart-title">
              <h3>Inspection Risk</h3>
              <span>Policy-driven queue</span>
            </div>
            <div class="stacked-bar">
              ${this.createStackedSegments(this._dashboard.inspectionDistribution)}
            </div>
            <ul class="legend horizontal">
              ${this.createLegendItems(this._dashboard.inspectionDistribution)}
            </ul>
          </article>

          <article class="chart-card category-card">
            <div class="chart-title">
              <h3>Category Distribution</h3>
              <span>Top equipment groups</span>
            </div>
            <div class="bar-chart">
              ${this.createBarRows(this._dashboard.categoryDistribution)}
            </div>
          </article>
        </div>
      </section>
    `;
  }

  createBarRows(items) {
    const maxValue = Math.max(...items.map((item) => item.value), 1);

    if (items.length === 0) {
      return `<p class="empty-chart">No category data available.</p>`;
    }

    return items
      .map((item) => {
        const width = Math.max(8, Math.round((item.value / maxValue) * 100));

        return /* html */ `
          <div class="bar-row">
            <span>${item.label}</span>
            <div class="bar-track">
              <div class="bar-fill" style="width: ${width}%"></div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  createConicGradient(items) {
    const total = this.getTotal(items);

    if (total === 0) {
      return "#e2e8f0";
    }

    let cursor = 0;
    const stops = items
      .filter((item) => item.value > 0)
      .map((item) => {
        const start = cursor;
        const end = cursor + (item.value / total) * 100;
        cursor = end;

        return `${item.color} ${start}% ${end}%`;
      });

    return `conic-gradient(${stops.join(", ")})`;
  }

  createLegendItems(items) {
    const total = this.getTotal(items);

    return items
      .map((item) => {
        const percentage = total === 0 ? 0 : Math.round((item.value / total) * 100);

        return /* html */ `
          <li>
            <span class="swatch ${item.className}" style="background: ${item.color}"></span>
            <span>${item.label}</span>
            <strong>${percentage}%</strong>
          </li>
        `;
      })
      .join("");
  }

  createStackedSegments(items) {
    const total = this.getTotal(items);

    if (total === 0) {
      return `<div class="segment empty" style="width: 100%"></div>`;
    }

    return items
      .filter((item) => item.value > 0)
      .map((item) => {
        const width = Math.max(4, (item.value / total) * 100);

        return /* html */ `
          <div
            class="segment ${item.className}"
            style="width: ${width}%; background: ${item.color}"
            title="${item.label}"
          ></div>
        `;
      })
      .join("");
  }

  getTotal(items) {
    return items.reduce((sum, item) => sum + item.value, 0);
  }
}
