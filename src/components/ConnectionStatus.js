import { formatTime } from "../utils/formatDateTime.js";

import connectionStatusCss from "./ConnectionStatus.css?raw";

export class ConnectionStatus extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._connection = {
      lastEventAt: null,
      message: "Waiting to start",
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
      <div class="connection">
        <span class="dot" aria-hidden="true"></span>
        <strong>Simulated updates</strong>
        <span class="message"></span>
        <time></time>
      </div>
    `;
    this.updateContent();
  }

  updateContent() {
    const shell = this.shadowRoot.querySelector(".connection");

    if (!shell) {
      this.render();
      return;
    }

    const { lastEventAt, message, status } = this._connection;
    shell.className = `connection ${status}`;
    this.shadowRoot.querySelector(".message").textContent = message;

    const time = this.shadowRoot.querySelector("time");
    time.hidden = !lastEventAt;
    time.dateTime = lastEventAt || "";
    time.textContent = lastEventAt ? formatTime(lastEventAt) : "";
  }
}
