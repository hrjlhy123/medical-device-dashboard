import engineeringEvidenceCss from "./EngineeringEvidence.css?raw";

const fallbackHealth = {
  checks: {
    api: "api-ready mode",
    auditLog: "documented",
    mockPhi: "none",
    rateLimit: "documented",
    reviewQueue: "mocked",
    rbac: "documented",
  },
  metrics: {
    devices: 4,
    p95ApiLatencyTargetMs: 180,
    readinessScore: 0,
    websocketThroughputTargetPerMinute: 600,
  },
  status: "fallback",
};

export class EngineeringEvidence extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._health = fallbackHealth;
    this._isApiOnline = false;
  }

  connectedCallback() {
    this.render();
    this.loadHealth();
  }

  async loadHealth() {
    try {
      const response = await fetch("/api/health", {
        credentials: "same-origin",
      });

      if (!response.ok) {
        throw new Error("Health endpoint unavailable.");
      }

      this._health = await response.json();
      this._isApiOnline = this._health.status === "ok";
      this.render();
    } catch {
      this._health = fallbackHealth;
      this._isApiOnline = false;
      this.render();
    }
  }

  render() {
    const metrics = this._health.metrics || fallbackHealth.metrics;
    const statusLabel = this._isApiOnline
      ? "API online"
      : "API-ready mode";
    const statusClass = this._isApiOnline ? "status" : "status offline";

    this.shadowRoot.innerHTML = /* html */ `
      <style>${engineeringEvidenceCss}</style>
      <section class="evidence" aria-label="Production engineering evidence">
        <header class="panel-header">
          <div>
            <p class="eyebrow">Production Evidence</p>
            <h2>Medical Device Operations Platform</h2>
          </div>
          <span class="${statusClass}">${statusLabel}</span>
        </header>

        <div class="evidence-grid">
          <article class="evidence-card">
            <strong>RBAC + Security</strong>
            <p>Admin, Technician, and Viewer roles with bearer-token authorization, API rate limiting, and mock healthcare data only.</p>
          </article>
          <article class="evidence-card">
            <strong>Operations API</strong>
            <p>REST endpoints support inventory pagination, filters, sorting, status updates, and a ${metrics.p95ApiLatencyTargetMs}ms p95 latency target.</p>
          </article>
          <article class="evidence-card">
            <strong>AI Review Queue</strong>
            <p>OCR/LLM-style work-order extraction creates human-review items for serial number, vendor, warranty, and maintenance actions.</p>
          </article>
          <article class="evidence-card">
            <strong>Delivery Evidence</strong>
            <p>Docker-ready Node server, API tests, audit trail, architecture notes, and ${metrics.websocketThroughputTargetPerMinute}/min realtime throughput target.</p>
          </article>
        </div>
      </section>
    `;
  }
}
