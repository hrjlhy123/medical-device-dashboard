# Medical Device Operations Platform

A production-minded healthcare operations dashboard for medical device
inventory, inspection risk, maintenance review, realtime status updates, and
multi-framework frontend architecture comparison.

The project started as a multi-framework frontend dashboard and has been
upgraded into a lightweight full-stack platform signal: native Web Components,
real React/Vue/Angular runtime mounts, a Node API, RBAC authorization, audit
logging, rate limiting, OCR-style review queue simulation, Docker deployment,
tests, and architecture/API documentation.

No real PHI is used. All healthcare data is mock operational data.

## Highlights

- Multi-framework UI modes: Vanilla JavaScript, React, Vue, and Angular
- Native Web Components with Shadow DOM and component-scoped CSS
- Section-level rendering for filters, selection, realtime updates, and toasts
- Node HTTP API with inventory pagination/filter/sort endpoints
- Demo RBAC users: Admin, Technician, and Viewer
- Audit log for login, inventory mutation, and OCR review actions
- OCR/LLM-style maintenance work-order extraction into a human review queue
- Rate limiting and bearer-token authorization
- Docker-ready production server serving both `/medical/` and `/api/*`
- Node test suite for health checks, RBAC, audit, and review queue behavior

## Run Locally

Install dependencies:

```shell
npm install
```

Run the Vite frontend during UI development:

```shell
npm run dev
```

Open [http://localhost:3001/medical/](http://localhost:3001/medical/).

Build and run the full-stack server:

```shell
npm run serve
```

The production-style server exposes:

- Frontend: [http://localhost:3001/medical/](http://localhost:3001/medical/)
- Health API: [http://localhost:3001/api/health](http://localhost:3001/api/health)
- API summary: [http://localhost:3001/api/openapi](http://localhost:3001/api/openapi)

## Demo API Users

| Username | Password | Role |
| --- | --- | --- |
| `admin` | `admin-demo` | Admin |
| `technician` | `tech-demo` | Technician |
| `viewer` | `viewer-demo` | Viewer |

Example login:

```shell
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"admin\",\"password\":\"admin-demo\"}"
```

## Commands

```shell
npm run dev
npm run build
npm start
npm run serve
npm test
```

## Architecture

- `src/frameworks/`: runtime-specific Vanilla, React, Vue, and Angular mounts
- `src/components/`: shared Web Components and dashboard design system
- `src/app/`: controller, renderer, lazy loading, and composition
- `src/domain/`: device selectors, mutation helpers, and inspection policy
- `src/services/`: repository and mock realtime socket
- `server/`: Node API, RBAC, audit, rate limiting, and review queue logic
- `tests/`: Node test coverage for backend behavior
- `docs/`: architecture and API documentation

See [docs/architecture.md](docs/architecture.md) and
[docs/api.md](docs/api.md) for more detail.

## Portfolio Positioning

This project is intended to demonstrate more than UI implementation:

- Healthcare operations domain modeling
- Full-stack API boundaries
- Security and RBAC awareness
- Human-in-the-loop AI/OCR workflow modeling
- Auditability and operational reliability
- Deployment and testing evidence

It remains lightweight enough to deploy without MongoDB or external services,
but the structure is ready for a real database, WebSocket gateway, and OCR/LLM
service integration.
