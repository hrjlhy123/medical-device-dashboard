const assert = require("node:assert/strict");
const test = require("node:test");
const { createOperationsApi } = require("../server/operationsApi.js");

const login = async (api, username, password) => {
  const response = await api.handle({
    body: {
      password,
      username,
    },
    method: "POST",
    url: "/api/auth/login",
  });

  assert.equal(response.status, 200);
  return response.body.token;
};

const authHeaders = (token) => ({
  Authorization: `Bearer ${token}`,
});

test("health check exposes production-readiness checks", async () => {
  const api = createOperationsApi();
  const response = await api.handle({
    method: "GET",
    url: "/api/health",
  });

  assert.equal(response.status, 200);
  assert.equal(response.body.status, "ok");
  assert.equal(response.body.checks.rbac, "enabled");
  assert.equal(response.body.checks.auditLog, "enabled");
  assert.equal(response.body.checks.reviewQueue, "enabled");
});

test("viewer can read devices but cannot update status", async () => {
  const api = createOperationsApi();
  const token = await login(api, "viewer", "viewer-demo");

  const readResponse = await api.handle({
    headers: authHeaders(token),
    method: "GET",
    url: "/api/devices?page=1&pageSize=2",
  });
  assert.equal(readResponse.status, 200);
  assert.equal(readResponse.body.items.length, 2);

  const writeResponse = await api.handle({
    body: {
      status: "Maintenance",
    },
    headers: authHeaders(token),
    method: "PATCH",
    url: "/api/devices/1/status",
  });
  assert.equal(writeResponse.status, 403);
});

test("technician can create OCR review items", async () => {
  const api = createOperationsApi();
  const token = await login(api, "technician", "tech-demo");

  const response = await api.handle({
    body: {
      fileName: "pump-maintenance-order.pdf",
      rawText:
        "Infusion Pump A12 preventive maintenance completed by vendor MedLine Systems. Serial IP-A12-9027.",
    },
    headers: authHeaders(token),
    method: "POST",
    url: "/api/ocr/work-orders",
  });

  assert.equal(response.status, 201);
  assert.equal(response.body.reviewItem.extracted.deviceName, "Infusion Pump A12");

  const queueResponse = await api.handle({
    headers: authHeaders(token),
    method: "GET",
    url: "/api/review-queue",
  });
  assert.equal(queueResponse.status, 200);
  assert.equal(queueResponse.body.total, 2);
});

test("admin can inspect audit log after inventory mutation", async () => {
  const api = createOperationsApi();
  const token = await login(api, "admin", "admin-demo");

  const createResponse = await api.handle({
    body: {
      category: "Monitoring",
      lastInspected: "2026-05-01",
      location: "Telemetry Unit",
      name: "Telemetry Bridge T9",
      status: "Available",
    },
    headers: authHeaders(token),
    method: "POST",
    url: "/api/devices",
  });
  assert.equal(createResponse.status, 201);

  const auditResponse = await api.handle({
    headers: authHeaders(token),
    method: "GET",
    url: "/api/audit",
  });
  assert.equal(auditResponse.status, 200);
  assert.ok(
    auditResponse.body.items.some((entry) => entry.action === "device-created"),
  );
});
