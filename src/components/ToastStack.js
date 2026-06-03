import { getAssetPath } from "../utils/assetPath.js";

export class ToastStack extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._toasts = [];
  }

  set toasts(toasts) {
    this._toasts = Array.isArray(toasts) ? toasts : [];
    this.render();
  }

  connectedCallback() {
    this.render();
    this.shadowRoot.addEventListener("click", this.handleClick);
  }

  disconnectedCallback() {
    this.shadowRoot.removeEventListener("click", this.handleClick);
  }

  handleClick = (event) => {
    const button = event.target.closest("button[data-toast-id]");

    if (!button) {
      return;
    }

    this.dispatchEvent(
      new CustomEvent("toast-dismiss", {
        bubbles: true,
        composed: true,
        detail: {
          toastId: button.dataset.toastId,
        },
      }),
    );
  };

  render() {
    this.shadowRoot.innerHTML = /* html */ `
      <link rel="stylesheet" href="${getAssetPath("src/components/ToastStack.css")}">
      <div class="toast-stack" aria-live="polite"></div>
    `;

    const stack = this.shadowRoot.querySelector(".toast-stack");

    this._toasts.forEach((toast) => {
      stack.append(this.createToastElement(toast));
    });
  }

  showToast(toast) {
    if (!toast) {
      return;
    }

    this._toasts = [toast, ...this._toasts].slice(0, 4);

    let stack = this.shadowRoot.querySelector(".toast-stack");

    if (!stack) {
      this.render();
      stack = this.shadowRoot.querySelector(".toast-stack");
    }

    stack.prepend(this.createToastElement(toast));

    const allowedIds = new Set(this._toasts.map((item) => item.id));
    stack.querySelectorAll("[data-toast-id]").forEach((item) => {
      if (!allowedIds.has(item.dataset.toastId)) {
        item.remove();
      }
    });
  }

  removeToast(toastId) {
    const toast = this.shadowRoot.querySelector(`[data-toast-id="${toastId}"]`);

    if (toast) {
      toast.remove();
    }

    this._toasts = this._toasts.filter((item) => item.id !== toastId);
  }

  createToastElement(toast) {
    const item = document.createElement("article");
    item.className = `toast ${toast.tone}`;
    item.dataset.toastId = toast.id;
    item.innerHTML = /* html */ `
      <div>
        <strong></strong>
        <p></p>
      </div>
      <button type="button" aria-label="Dismiss notification">x</button>
    `;

    item.querySelector("strong").textContent = toast.title;
    item.querySelector("p").textContent = toast.message;
    item.querySelector("button").dataset.toastId = toast.id;

    return item;
  }
}
