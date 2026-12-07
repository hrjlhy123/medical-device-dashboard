import dashboardHeroCss from "./DashboardHero.css?raw";

export class DashboardHero extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.render();
  }

  render() {
    this.shadowRoot.innerHTML = /* html */ `
      <style>${dashboardHeroCss}</style>
      <div class="hero">
        <h1>Medical equipment register</h1>
        <p>Track locations, availability, and inspection dates.</p>
      </div>
    `;
  }
}
