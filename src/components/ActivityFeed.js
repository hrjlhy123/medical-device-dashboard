import { formatTime } from "../utils/formatDateTime.js";

import { getAssetPath } from "../utils/assetPath.js";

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

    const count = this.shadowRoot.querySelector(".panel-header span");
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
      <link rel="stylesheet" href="${getAssetPath("src/components/ActivityFeed.css")}">
      <section class="activity-panel" aria-label="Live activity">
        <div class="panel-header">
          <div>
            <p class="eyebrow">Operations</p>
            <h2>Live Activity</h2>
          </div>
          <span>${this._entries.length}</span>
        </div>
        <ol class="activity-list"></ol>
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
    item.className = `activity-item ${entry.type}`;
    item.dataset.entryId = entry.id;
    item.innerHTML = /* html */ `
      <div class="activity-dot"></div>
      <div>
        <div class="activity-title"></div>
        <p></p>
        <span></span>
      </div>
    `;

    item.querySelector(".activity-title").textContent = entry.title;
    item.querySelector("p").textContent = entry.description;
    item.querySelector("span").textContent =
      `${formatTime(entry.timestamp)} · ${entry.source}`;

    return item;
  }
}
