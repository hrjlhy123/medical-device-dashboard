import { formatTime } from "../utils/formatDateTime.js";

import activityFeedCss from "./ActivityFeed.css?raw";

const sourceLabels = {
  app: "App",
  "detail-panel": "Device details",
  form: "Add device",
  "mock-socket": "Simulator",
  repository: "Inventory",
};

export class ActivityFeed extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._entries = [];
  }

  set entries(entries) {
    this._entries = Array.isArray(entries) ? entries : [];
    this.render();
  }

  connectedCallback() {
    this.render();
  }

  prependEntry(entry, entries) {
    if (!entry) {
      return;
    }

    this._entries = Array.isArray(entries) ? entries : [entry, ...this._entries];

    if (!this.shadowRoot.querySelector(".activity-list")) {
      this.render();
      return;
    }

    const list = this.shadowRoot.querySelector(".activity-list");
    const empty = list.querySelector(".empty");

    if (empty) {
      empty.remove();
    }

    list.prepend(this.createEntryElement(entry));

    const count = this.shadowRoot.querySelector("[data-count]");
    count.textContent = String(this._entries.length);

    const allowedIds = new Set(this._entries.map((item) => item.id));
    list.querySelectorAll("[data-entry-id]").forEach((item) => {
      if (!allowedIds.has(item.dataset.entryId)) {
        item.remove();
      }
    });
  }

  render() {
    this.shadowRoot.innerHTML = /* html */ `
      <style>${activityFeedCss}</style>
      <section class="activity-panel" aria-labelledby="activity-title">
        <header class="panel-header">
          <h2 id="activity-title">Recent activity</h2>
          <span><span data-count>${this._entries.length}</span> shown</span>
        </header>
        <ol class="activity-list" role="list"></ol>
      </section>
    `;

    const list = this.shadowRoot.querySelector(".activity-list");

    if (this._entries.length === 0) {
      list.innerHTML = `<li class="empty">No activity yet.</li>`;
      return;
    }

    this._entries.forEach((entry) => {
      list.append(this.createEntryElement(entry));
    });
  }

  createEntryElement(entry) {
    const item = document.createElement("li");
    item.className = "activity-item";
    item.dataset.entryId = entry.id;
    item.innerHTML = /* html */ `
      <div class="activity-title"></div>
      <p></p>
      <div class="meta"><time></time> · <span></span></div>
    `;

    item.querySelector(".activity-title").textContent = entry.title;
    item.querySelector("p").textContent = entry.description;
    const time = item.querySelector("time");
    time.dateTime = entry.timestamp;
    time.textContent = formatTime(entry.timestamp);
    item.querySelector("span").textContent = sourceLabels[entry.source] || entry.source;

    return item;
  }
}
