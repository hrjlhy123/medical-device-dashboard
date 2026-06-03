# Architecture

## System Shape

```mermaid
flowchart LR
  Browser["Browser UI\nWeb Components + framework host"]
  Runtime["Runtime modes\nVanilla / React / Vue / Angular"]
  Domain["Shared domain layer\nselectors, policies, mutations"]
  LocalRepo["Local repository\nlocalStorage fallback"]
  Api["Node Operations API\nREST + RBAC + audit"]
  Review["AI/OCR review queue\nhuman approval model"]
  Audit["Audit log\nsecurity and inventory events"]

  Browser --> Runtime
  Runtime --> Domain
  Domain --> LocalRepo
  Browser --> Api
  Api --> Review
  Api --> Audit
```

## Frontend

The frontend keeps the original multi-framework goal, but the product surface is
now positioned as a medical operations platform instead of only a framework
comparison demo.

- Vanilla mode uses native Web Components and Shadow DOM.
- React, Vue, and Angular modes are real runtime mounts loaded through dynamic
  imports.
- Shared domain logic lives outside the framework-specific mounts.
- Rendering is split by section, so filtering, selection, realtime updates, and
  toasts can update locally instead of forcing full-page refreshes.

## Backend

The backend is intentionally lightweight and dependency-free:

- Node `http` server
- REST-style API under `/api/*`
- In-memory mock healthcare operations data
- Bearer-token sessions for demo users
- RBAC permission checks
- Per-client rate limiting
- Audit log
- OCR-style maintenance work-order review queue

This avoids MongoDB deployment friction while still showing production-grade
system boundaries. A real implementation could replace the in-memory state with
PostgreSQL or MongoDB without changing the frontend concepts.

## Security Model

The project uses mock operational data only. No PHI is stored or transmitted.

Roles:

- Admin: full device, review, and audit access
- Technician: device write access and review queue access
- Viewer: read-only inventory and review queue access

## Reliability Evidence

- `npm test` covers health checks, RBAC, OCR review item creation, and audit log
  behavior.
- `npm run serve` builds the frontend and serves both the UI and API from the
  same Node process.
- `Dockerfile` and `docker-compose.yml` provide a deployment-ready path.
- `/api/health` exposes service checks and dashboard metrics.
