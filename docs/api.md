# API Reference

Base URL:

```text
http://localhost:3001/api
```

## Authentication

`POST /auth/login`

Request:

```json
{
  "username": "admin",
  "password": "admin-demo"
}
```

Response:

```json
{
  "token": "demo-bearer-token",
  "user": {
    "id": "usr-admin",
    "name": "Operations Admin",
    "role": "Admin",
    "permissions": ["device:read", "device:write"]
  }
}
```

Use the token in subsequent requests:

```text
Authorization: Bearer <token>
```

## Endpoints

| Method | Path | Permission | Purpose |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Service checks and operational metrics |
| `GET` | `/openapi` | Public | Lightweight endpoint summary |
| `POST` | `/auth/login` | Public | Demo authentication |
| `GET` | `/devices` | `device:read` | Paginated inventory query |
| `POST` | `/devices` | `device:write` | Create a device record |
| `PATCH` | `/devices/:id/status` | `device:write` | Update device status |
| `GET` | `/review-queue` | `review:read` | Human review queue |
| `POST` | `/ocr/work-orders` | `review:write` | Simulate OCR extraction |
| `GET` | `/audit` | `audit:read` | Audit log |

## Query Devices

`GET /devices?search=pump&status=All&risk=Overdue&sort=inspectionRisk&page=1&pageSize=25`

Supported filters:

- `search`: name, category, location, vendor, or serial number
- `status`: `All`, `Available`, `In Use`, `Maintenance`
- `risk`: `All`, `Current`, `Due Soon`, `Overdue`
- `sort`: `inspectionRisk`, `name`, `status`
- `page` and `pageSize`

## OCR Work-Order Simulation

`POST /ocr/work-orders`

Request:

```json
{
  "fileName": "pump-maintenance-order.pdf",
  "documentType": "maintenance-work-order",
  "rawText": "Infusion Pump A12 preventive maintenance completed..."
}
```

The API creates a review item with extracted device name, serial number, vendor,
warranty date, and maintenance action. This models an AI/OCR workflow with
human approval instead of blindly applying model output.

## RBAC Behavior

- `Viewer` can read devices and review items, but cannot mutate inventory.
- `Technician` can update inventory and create OCR review items.
- `Admin` can read audit logs.

All mutation and login actions write audit entries.
