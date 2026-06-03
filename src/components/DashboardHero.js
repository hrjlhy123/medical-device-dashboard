import { getArchitectureMode } from "../architectures/architectureRegistry.js";
import { getAssetPath } from "../utils/assetPath.js";

export class DashboardHero extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._architecture = getArchitectureMode("vanilla");
  }

  set architecture(mode) {
    this._architecture = getArchitectureMode(mode);
    this.render();
  }

  connectedCallback() {
    this.render();
  }

  render() {
    this.shadowRoot.innerHTML = /* html */ `
      <link rel="stylesheet" href="${getAssetPath("src/components/DashboardHero.css")}">
      <div class="hero">
        <div>
          <p class="eyebrow">Applied Medical Practice Project</p>
          <h1>Medical Device Inventory Dashboard</h1>
          <p class="subtitle">
            ${this._architecture.description}
          </p>
          <p class="architecture-pattern">${this._architecture.pattern}</p>
        </div>
      </div>
    `;
  }
}
