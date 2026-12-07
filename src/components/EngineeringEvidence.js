import engineeringEvidenceCss from "./EngineeringEvidence.css?raw";

const repositoryUrl = "https://github.com/hrjlhy123/medical-device-dashboard";

const frameworkNotes = {
  vanilla: {
    description: "Vanilla JavaScript inserts the shared HTML and starts the controller directly.",
    file: "vanilla/mountVanillaDashboard.js",
  },
  react: {
    description: "React mounts with createRoot and starts the controller in useEffect.",
    file: "react/mountReactDashboard.js",
  },
  vue: {
    description: "Vue mounts with createApp and starts the controller in onMounted.",
    file: "vue/mountVueDashboard.js",
  },
  angular: {
    description: "Angular bootstraps a standalone component and starts the controller in ngAfterViewInit.",
    file: "angular/mountAngularDashboard.js",
  },
};

export class EngineeringEvidence extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._architecture = "vanilla";
  }

  set architecture(mode) {
    if (mode !== this._architecture) {
      this._architecture = mode;
      this.updateFrameworkNote();
    }
  }

  connectedCallback() {
    this.render();
    this.loadHealth();
  }

  async loadHealth() {
    const status = this.shadowRoot.querySelector(".status");
    let isOnline = false;

    try {
      const response = await fetch("/api/health", {
        credentials: "same-origin",
      });

      if (response.ok) {
        const health = await response.json();
        isOnline = health.status === "ok";
      }
    } catch {
      // The browser demo can run on its own when the Node server is unavailable.
    }

    status.textContent = isOnline ? "Node API online" : "Browser demo only";
    status.classList.toggle("online", isOnline);
  }

  updateFrameworkNote() {
    const note = this.shadowRoot.querySelector(".framework-note");
    if (!note) {
      return;
    }

    const { description, file } = frameworkNotes[this._architecture] || frameworkNotes.vanilla;
    note.querySelector("span").textContent = description;
    note.querySelector("a").href = `${repositoryUrl}/blob/master/src/frameworks/${file}`;
  }

  render() {
    this.shadowRoot.innerHTML = /* html */ `
      <style>${engineeringEvidenceCss}</style>
      <section class="notes" aria-labelledby="project-notes-title">
        <header class="panel-header">
          <h2 id="project-notes-title">Project notes</h2>
          <span class="status" role="status">Checking Node API…</span>
        </header>

        <dl>
          <div>
            <dt>Framework mounts</dt>
            <dd>All four modes share the same Web Components, device rules and inventory actions.</dd>
            <dd class="framework-note"><span></span> <a>Mount code</a></dd>
          </div>
          <div>
            <dt>Where edits are saved</dt>
            <dd>The inventory uses sample data saved in this browser. A timer changes device statuses to test how the list and activity log update.</dd>
          </div>
          <div>
            <dt>What the Node API covers</dt>
            <dd>The API is a separate demo with inventory queries, role checks and an audit log.</dd>
          </div>
          <div>
            <dt>How work orders are reviewed</dt>
            <dd>A mock OCR endpoint puts extracted fields in a review queue for a technician to check.</dd>
          </div>
        </dl>

        <div class="note-links">
          <a href="${repositoryUrl}">Source code</a>
          <a href="${repositoryUrl}/blob/master/docs/api.md">API docs</a>
        </div>
      </section>
    `;
    this.updateFrameworkNote();
  }
}
