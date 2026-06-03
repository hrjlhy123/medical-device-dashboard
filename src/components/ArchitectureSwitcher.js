import { architectureModes } from "../architectures/architectureRegistry.js";
import { dashboardEvents } from "../events/dashboardEvents.js";
import { getAssetPath } from "../utils/assetPath.js";

export class ArchitectureSwitcher extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._value = "vanilla";
  }

  set value(value) {
    this._value = value || "vanilla";
    this.updateButtons();
  }

  connectedCallback() {
    this.render();
    this.shadowRoot.addEventListener("click", this.handleClick);
  }

  disconnectedCallback() {
    this.shadowRoot.removeEventListener("click", this.handleClick);
  }

  handleClick = (event) => {
    const button = event.target.closest("button[data-mode]");

    if (!button || button.dataset.mode === this._value) {
      return;
    }

    this._value = button.dataset.mode;
    this.updateButtons();
    this.dispatchEvent(
      new CustomEvent(dashboardEvents.architectureChange, {
        bubbles: true,
        composed: true,
        detail: {
          mode: this._value,
        },
      }),
    );
  };

  render() {
    this.shadowRoot.innerHTML = /* html */ `
      <link rel="stylesheet" href="${getAssetPath("src/components/ArchitectureSwitcher.css")}">
      <section class="switcher" aria-label="Architecture switcher">
        ${architectureModes
          .map(
            (mode) => /* html */ `
              <button type="button" data-mode="${mode.id}">
                ${mode.label}
              </button>
            `,
          )
          .join("")}
      </section>
    `;
    this.updateButtons();
  }

  updateButtons() {
    const buttons = this.shadowRoot.querySelectorAll("button[data-mode]");

    buttons.forEach((button) => {
      const isActive = button.dataset.mode === this._value;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  }
}
