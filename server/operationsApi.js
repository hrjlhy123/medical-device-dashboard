const crypto = require("node:crypto");

const roles = {
  Admin: [
    "audit:read",
    "device:read",
    "device:write",
    "review:read",
    "review:write",
  ],
  Technician: ["device:read", "device:write", "review:read", "review:write"],
  Viewer: ["device:read", "review:read"],
};

const users = [
  {
    id: "usr-admin",
    name: "Operations Admin",
    password: "admin-demo",
    role: "Admin",
    username: "admin",
  },
  {
    id: "usr-tech",
    name: "Biomedical Technician",
    password: "tech-demo",
    role: "Technician",
    username: "technician",
  },
  {
    id: "usr-viewer",
    name: "Clinical Viewer",
    password: "viewer-demo",
    role: "Viewer",
    username: "viewer",
  },
];

const seedDevices = [
  {
    id: 1,
    name: "Surgical Camera System",
    category: "Imaging",
    status: "Available",
    lastInspected: "2026-04-12",
    location: "OR Room 2",
    serialNumber: "SC-OR2-4401",
    vendor: "Northbridge Imaging",
    warrantyExpires: "2027-08-31",
    purchaseOrder: "PO-2025-1182",
    lifecycleStage: "Operational",
  },
  {
    id: 2,
    name: "Infusion Pump A12",
    category: "Patient Care",
    status: "In Use",
    lastInspected: "2026-04-08",
    location: "ICU",
    serialNumber: "IP-A12-9027",
    vendor: "MedLine Systems",
    warrantyExpires: "2026-12-15",
    purchaseOrder: "PO-2025-1044",
    lifecycleStage: "Operational",
  },
  {
    id: 3,
    name: "Laparoscopic Instrument Set",
    category: "Surgical Tools",
    status: "Maintenance",
    lastInspected: "2026-03-29",
    location: "Sterilization Unit",
    serialNumber: "LIS-7730",
    vendor: "Steris Clinical",
    warrantyExpires: "2026-09-30",
    purchaseOrder: "PO-2024-7781",
    lifecycleStage: "Inspection Hold",
  },
  {
    id: 4,
    name: "Patient Monitor X200",
    category: "Monitoring",
    status: "Available",
    lastInspected: "2026-04-18",
    location: "Recovery Room",
    serialNumber: "PM-X200-1852",
    vendor: "VitalTrack Health",
    warrantyExpires: "2028-02-01",
    purchaseOrder: "PO-2026-0096",
    lifecycleStage: "Operational",
  },
];

const defaultReviewQueue = [
  {
    id: "rev-1001",
    confidence: 0.91,
    createdAt: "2026-05-16T14:22:00.000Z",
    documentType: "maintenance-work-order",
    extracted: {
      deviceName: "Laparoscopic Instrument Set",
      maintenanceAction: "Blade alignment and sterilization validation",
      serialNumber: "LIS-7730",
      vendor: "Steris Clinical",
      warrantyDate: "2026-09-30",
    },
    status: "Needs human review",
  },
];

const clone = (value) => JSON.parse(JSON.stringify(value));

const json = (status, body, headers = {}) => ({
  body,
  headers: {
    "Content-Type": "application/json",
    ...headers,
  },
  status,
});

const normalizeHeaders = (headers = {}) =>
  Object.fromEntries(
    Object.entries(headers).map(([key, value]) => [key.toLowerCase(), value]),
  );

const getInspectionAgeDays = (device, now) => {
  const inspectedAt = new Date(`${device.lastInspected}T00:00:00.000Z`);
  return Math.max(0, Math.round((now.getTime() - inspectedAt.getTime()) / 86400000));
};

const getRiskLevel = (device, now) => {
  const ageDays = getInspectionAgeDays(device, now);

  if (ageDays >= 45) {
    return "Overdue";
  }

  if (ageDays >= 30) {
    return "Due Soon";
  }

  return "Current";
};

const getDashboardMetrics = (devices, now) => {
  const byStatus = devices.reduce((acc, device) => {
    acc[device.status] = (acc[device.status] || 0) + 1;
    return acc;
  }, {});
  const overdue = devices.filter((device) => getRiskLevel(device, now) === "Overdue").length;

  return {
    devices: devices.length,
    overdueInspections: overdue,
    p95ApiLatencyTargetMs: 180,
    readinessScore: devices.length
      ? Math.round(((devices.length - overdue) / devices.length) * 100)
      : 0,
    statusMix: byStatus,
    websocketThroughputTargetPerMinute: 600,
  };
};

const createAuditEntry = ({ action, actor, details, now, target, type = "system" }) => ({
  id: crypto.randomUUID(),
  action,
  actor: actor
    ? {
        id: actor.id,
        name: actor.name,
        role: actor.role,
      }
    : {
        id: "system",
        name: "System",
        role: "System",
      },
  details,
  target,
  timestamp: now().toISOString(),
  type,
});

const applyDeviceQuery = (devices, searchParams, now) => {
  const search = (searchParams.get("search") || "").trim().toLowerCase();
  const status = searchParams.get("status") || "All";
  const risk = searchParams.get("risk") || "All";
  const sort = searchParams.get("sort") || "inspectionRisk";

  const filtered = devices.filter((device) => {
    const matchesSearch =
      !search ||
      [device.name, device.category, device.location, device.vendor, device.serialNumber]
        .join(" ")
        .toLowerCase()
        .includes(search);
    const matchesStatus = status === "All" || device.status === status;
    const matchesRisk = risk === "All" || getRiskLevel(device, now()) === risk;

    return matchesSearch && matchesStatus && matchesRisk;
  });

  const sorted = filtered.toSorted((a, b) => {
    if (sort === "name") {
      return a.name.localeCompare(b.name);
    }

    if (sort === "status") {
      return a.status.localeCompare(b.status);
    }

    return getInspectionAgeDays(b, now()) - getInspectionAgeDays(a, now());
  });

  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize")) || 25));
  const start = (page - 1) * pageSize;

  return {
    items: sorted.slice(start, start + pageSize),
    page,
    pageSize,
    total: sorted.length,
  };
};

function createOperationsApi({
  clock = () => new Date(),
  devices = seedDevices,
  requestLimit = 120,
  requestWindowMs = 60000,
} = {}) {
  const state = {
    auditLog: [],
    devices: clone(devices),
    rateBuckets: new Map(),
    reviewQueue: clone(defaultReviewQueue),
    sessions: new Map(),
  };

  const now = clock;

  const audit = (entry) => {
    state.auditLog = [
      createAuditEntry({
        ...entry,
        now,
      }),
      ...state.auditLog,
    ].slice(0, 200);
  };

  audit({
    action: "operations-api-booted",
    details: "Seeded mock healthcare operations data with no PHI.",
    target: "api",
  });

  const getClientKey = (headers) =>
    headers["x-forwarded-for"] || headers["x-real-ip"] || "local-dev";

  const rateLimit = (headers) => {
    const key = getClientKey(headers);
    const currentTime = now().getTime();
    const bucket = state.rateBuckets.get(key) || {
      count: 0,
      resetAt: currentTime + requestWindowMs,
    };

    if (bucket.resetAt <= currentTime) {
      bucket.count = 0;
      bucket.resetAt = currentTime + requestWindowMs;
    }

    bucket.count += 1;
    state.rateBuckets.set(key, bucket);

    if (bucket.count > requestLimit) {
      return json(429, {
        error: "Rate limit exceeded",
        resetAt: new Date(bucket.resetAt).toISOString(),
      });
    }

    return null;
  };

  const getActor = (headers) => {
    const authHeader = headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    return token ? state.sessions.get(token) : null;
  };

  const requirePermission = (headers, permission) => {
    const actor = getActor(headers);

    if (!actor) {
      return {
        actor: null,
        response: json(401, {
          error: "Authentication required",
        }),
      };
    }

    if (!roles[actor.role]?.includes(permission)) {
      return {
        actor,
        response: json(403, {
          error: `Role ${actor.role} cannot perform ${permission}.`,
        }),
      };
    }

    return {
      actor,
      response: null,
    };
  };

  const login = (body) => {
    const user = users.find(
      (item) => item.username === body.username && item.password === body.password,
    );

    if (!user) {
      return json(401, {
        error: "Invalid username or password",
      });
    }

    const token = crypto.randomUUID();
    const actor = {
      id: user.id,
      name: user.name,
      permissions: roles[user.role],
      role: user.role,
      username: user.username,
    };

    state.sessions.set(token, actor);
    audit({
      action: "user-login",
      actor,
      details: `${actor.name} authenticated with ${actor.role} access.`,
      target: actor.id,
      type: "security",
    });

    return json(200, {
      token,
      user: actor,
    });
  };

  const createDevice = (body, actor) => {
    const requiredFields = ["name", "category", "status", "lastInspected", "location"];
    const missing = requiredFields.filter((field) => !body[field]);

    if (missing.length) {
      return json(400, {
        error: `Missing required fields: ${missing.join(", ")}`,
      });
    }

    const nextId = Math.max(0, ...state.devices.map((device) => Number(device.id))) + 1;
    const createdDevice = {
      id: nextId,
      lifecycleStage: "Operational",
      purchaseOrder: body.purchaseOrder || `PO-${now().getUTCFullYear()}-${String(nextId).padStart(4, "0")}`,
      serialNumber: body.serialNumber || `MD-${String(nextId).padStart(5, "0")}`,
      vendor: body.vendor || "Internal Biomedical Team",
      warrantyExpires: body.warrantyExpires || "2027-12-31",
      ...body,
    };

    state.devices.unshift(createdDevice);
    audit({
      action: "device-created",
      actor,
      details: `${createdDevice.name} was added to ${createdDevice.location}.`,
      target: String(createdDevice.id),
      type: "inventory",
    });

    return json(201, {
      device: createdDevice,
    });
  };

  const updateStatus = (deviceId, body, actor) => {
    const nextStatus = body.status;
    const allowedStatuses = new Set(["Available", "In Use", "Maintenance"]);

    if (!allowedStatuses.has(nextStatus)) {
      return json(400, {
        error: "Status must be Available, In Use, or Maintenance.",
      });
    }

    const device = state.devices.find((item) => String(item.id) === String(deviceId));

    if (!device) {
      return json(404, {
        error: "Device not found",
      });
    }

    const oldStatus = device.status;
    device.status = nextStatus;

    audit({
      action: "device-status-updated",
      actor,
      details: `${device.name} changed from ${oldStatus} to ${nextStatus}.`,
      target: String(device.id),
      type: "inventory",
    });

    return json(200, {
      device,
    });
  };

  const createReviewItem = (body, actor) => {
    const documentType = body.documentType || "maintenance-work-order";
    const rawText = body.rawText || "";
    const sourceName = body.fileName || "uploaded-document.pdf";
    const confidence = rawText.length > 80 ? 0.92 : 0.78;
    const matchedDevice =
      state.devices.find((device) =>
        rawText.toLowerCase().includes(device.name.toLowerCase()),
      ) || state.devices[0];
    const reviewItem = {
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      confidence,
      createdAt: now().toISOString(),
      documentType,
      extracted: {
        deviceName: matchedDevice.name,
        maintenanceAction: body.maintenanceAction || "Preventive maintenance review",
        serialNumber: matchedDevice.serialNumber,
        vendor: matchedDevice.vendor,
        warrantyDate: matchedDevice.warrantyExpires,
      },
      sourceName,
      status: confidence >= 0.9 ? "Ready for technician approval" : "Needs human review",
    };

    state.reviewQueue.unshift(reviewItem);
    audit({
      action: "ocr-review-created",
      actor,
      details: `OCR mock extracted ${matchedDevice.name} from ${sourceName}.`,
      target: reviewItem.id,
      type: "ai-review",
    });

    return json(201, {
      reviewItem,
    });
  };

  const openApiSummary = () =>
    json(200, {
      auth: "POST /api/auth/login returns a bearer token. Demo users: admin/admin-demo, technician/tech-demo, viewer/viewer-demo.",
      endpoints: [
        "GET /api/health",
        "POST /api/auth/login",
        "GET /api/devices?search=&status=&risk=&sort=&page=&pageSize=",
        "POST /api/devices",
        "PATCH /api/devices/:id/status",
        "GET /api/review-queue",
        "POST /api/ocr/work-orders",
        "GET /api/audit",
      ],
      security: {
        permissions: roles,
        rateLimit: `${requestLimit} requests per ${requestWindowMs / 1000}s per client`,
      },
    });

  const handle = async ({ body = {}, headers = {}, method = "GET", url = "/" }) => {
    const normalizedHeaders = normalizeHeaders(headers);
    const parsedUrl = new URL(url, "http://localhost");
    const pathname = parsedUrl.pathname;
    const limited = rateLimit(normalizedHeaders);

    if (limited) {
      return limited;
    }

    if (method === "OPTIONS") {
      return json(204, null);
    }

    if (method === "GET" && pathname === "/api/health") {
      return json(200, {
        checks: {
          api: "online",
          auditLog: "enabled",
          mockPhi: "none",
          rateLimit: "enabled",
          reviewQueue: "enabled",
          rbac: "enabled",
        },
        metrics: getDashboardMetrics(state.devices, now()),
        service: "Medical Device Operations API",
        status: "ok",
      });
    }

    if (method === "GET" && pathname === "/api/openapi") {
      return openApiSummary();
    }

    if (method === "POST" && pathname === "/api/auth/login") {
      return login(body);
    }

    if (method === "GET" && pathname === "/api/devices") {
      const { actor, response } = requirePermission(normalizedHeaders, "device:read");
      if (response) return response;

      audit({
        action: "device-query",
        actor,
        details: "Device inventory queried with pagination/filter/sort.",
        target: "devices",
        type: "inventory",
      });

      return json(200, {
        ...applyDeviceQuery(state.devices, parsedUrl.searchParams, now),
        metrics: getDashboardMetrics(state.devices, now()),
      });
    }

    if (method === "POST" && pathname === "/api/devices") {
      const { actor, response } = requirePermission(normalizedHeaders, "device:write");
      if (response) return response;

      return createDevice(body, actor);
    }

    const statusMatch = pathname.match(/^\/api\/devices\/([^/]+)\/status$/);
    if (method === "PATCH" && statusMatch) {
      const { actor, response } = requirePermission(normalizedHeaders, "device:write");
      if (response) return response;

      return updateStatus(statusMatch[1], body, actor);
    }

    if (method === "GET" && pathname === "/api/review-queue") {
      const { response } = requirePermission(normalizedHeaders, "review:read");
      if (response) return response;

      return json(200, {
        items: state.reviewQueue,
        total: state.reviewQueue.length,
      });
    }

    if (method === "POST" && pathname === "/api/ocr/work-orders") {
      const { actor, response } = requirePermission(normalizedHeaders, "review:write");
      if (response) return response;

      return createReviewItem(body, actor);
    }

    if (method === "GET" && pathname === "/api/audit") {
      const { response } = requirePermission(normalizedHeaders, "audit:read");
      if (response) return response;

      return json(200, {
        items: state.auditLog,
        total: state.auditLog.length,
      });
    }

    return json(404, {
      error: "Route not found",
    });
  };

  return {
    handle,
    state,
  };
}

module.exports = {
  createOperationsApi,
  roles,
};
