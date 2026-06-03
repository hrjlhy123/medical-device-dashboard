import { formatTime } from "../utils/formatDateTime.js";

import connectionStatusCss from "./ConnectionStatus.css?raw";

export class ConnectionStatus extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._connection = {
      lastEventAt: null,
      message: "Mock socket idle",
      status: "offline",
    };
  }

  set connection(connection) {
    this._connection = {
      ...this._connection,
      ...(connection || {}),
    };
    this.updateContent();
  }

  connectedCallback() {
    this.render();
  }

  render() {
    this.shadowRoot.innerHTML = /* html */ `
      <style>${connectionStatusCss}</style>
      <section class="connection">
        <span class="dot" aria-hidden="true"></span>
        <div>
          <strong></strong>
          <span></span>
        </div>
        <time></time>
      </section>
    `;
    this.updateContent();
  }

  updateContent() {
    const shell = this.shadowRoot.querySelector(".connection");

    if (!shell) {
      this.render();
      return;
    }

    shell.className = `connection ${this._connection.status}`;
    this.shadowRoot.querySelector("strong").textContent = this.getStatusLabel();
    this.shadowRoot.querySelector("div span").textContent = this._connection.message;
    this.shadowRoot.querySelector("time").textContent = formatTime(
      this._connection.lastEventAt,
    );
  }

  getStatusLabel() {
    if (this._connection.status === "online") {
      return "Mock socket online";
    }

    if (this._connection.status === "connecting") {
      return "Mock socket connecting";
    }

    return "Mock socket offline";
  }
}
