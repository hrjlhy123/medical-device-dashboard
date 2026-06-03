import { DEVICE_STATUSES } from "./deviceConstants.js";
import { decorateDevice } from "./inspectionPolicy.js";

export function getFilteredDevices(devices, filters) {
  const searchText = String(filters.searchText || "").toLowerCase();
  const statusFilter = filters.statusFilter || "All";
  const riskFilter = filters.riskFilter || "All";
  const sortBy = filters.sortBy || "name";

  return devices
    .map((device) => decorateDevice(device))
    .filter((device) => {
      const matchesSearch =
        device.name.toLowerCase().includes(searchText) ||
        device.category.toLowerCase().includes(searchText) ||
        device.location.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "All" || device.status === statusFilter;

      const matchesRisk =
        riskFilter === "All" || device.inspection.severity === riskFilter;

      return matchesSearch && matchesStatus && matchesRisk;
    })
    .sort((a, b) => compareDevices(a, b, sortBy));
}

export function getDeviceMetrics(devices) {
  const byStatus = DEVICE_STATUSES.reduce((metrics, status) => {
    metrics[status] = 0;
    return metrics;
  }, {});

  devices.forEach((device) => {
    byStatus[device.status] = (byStatus[device.status] || 0) + 1;
  });

  return {
    total: devices.length,
    available: byStatus.Available || 0,
    inUse: byStatus["In Use"] || 0,
    maintenance: byStatus.Maintenance || 0,
  };
}

export function findDeviceById(devices, deviceId) {
  return devices.find((device) => String(device.id) === String(deviceId)) || null;
}

export function getSelectedDeviceViewModel(device) {
  return device ? decorateDevice(device) : null;
}

export function getInspectionQueue(devices) {
  return devices
    .map((device) => decorateDevice(device))
    .filter((device) => device.inspection.severity !== "healthy")
    .sort((a, b) => {
      if (a.inspection.sortPriority !== b.inspection.sortPriority) {
        return a.inspection.sortPriority - b.inspection.sortPriority;
      }

      return b.inspection.ageDays - a.inspection.ageDays;
    });
}

export function getOperationalInsights(devices) {
  const decoratedDevices = devices.map((device) => decorateDevice(device));
  const metrics = getDeviceMetrics(devices);
  const attentionCount = decoratedDevices.filter(
    (device) =>
      device.status === "Maintenance" ||
      device.inspection.severity === "critical" ||
      device.inspection.severity === "warning",
  ).length;
  const overdueCount = decoratedDevices.filter(
    (device) => device.inspection.severity === "critical",
  ).length;
  const dueSoonCount = decoratedDevices.filter(
    (device) => device.inspection.severity === "warning",
  ).length;
  const readinessScore =
    metrics.total === 0
      ? 100
      : Math.max(0, Math.round(((metrics.available - overdueCount) / metrics.total) * 100));

  const locations = new Set(devices.map((device) => device.location));
  const categories = new Set(devices.map((device) => device.category));

  return {
    attentionCount,
    categoryCount: categories.size,
    dueSoonCount,
    locationCount: locations.size,
    overdueCount,
    readinessScore,
  };
}

export function getOperationalDashboard(devices) {
  const decoratedDevices = devices.map((device) => decorateDevice(device));
  const metrics = getDeviceMetrics(devices);
  const insights = getOperationalInsights(devices);
  const inspectionCounts = decoratedDevices.reduce(
    (counts, device) => {
      counts[device.inspection.severity] =
        (counts[device.inspection.severity] || 0) + 1;
      return counts;
    },
    {
      critical: 0,
      healthy: 0,
      unknown: 0,
      warning: 0,
    },
  );
  const categoryCounts = devices.reduce((counts, device) => {
    counts[device.category] = (counts[device.category] || 0) + 1;
    return counts;
  }, {});

  return {
    categoryDistribution: Object.entries(categoryCounts)
      .map(([label, value]) => ({
        label,
        value,
      }))
      .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label))
      .slice(0, 6),
    inspectionDistribution: [
      {
        className: "critical",
        color: "#b42318",
        label: "Overdue",
        value: inspectionCounts.critical,
      },
      {
        className: "warning",
        color: "#a35a00",
        label: "Due Soon",
        value: inspectionCounts.warning,
      },
      {
        className: "healthy",
        color: "#147a45",
        label: "Current",
        value: inspectionCounts.healthy,
      },
      {
        className: "unknown",
        color: "#64748b",
        label: "Unknown",
        value: inspectionCounts.unknown,
      },
    ],
    insights,
    readinessScore: insights.readinessScore,
    statusDistribution: [
      {
        className: "available",
        color: "#147a45",
        label: "Available",
        value: metrics.available,
      },
      {
        className: "in-use",
        color: "#1d5fbf",
        label: "In Use",
        value: metrics.inUse,
      },
      {
        className: "maintenance",
        color: "#a35a00",
        label: "Maintenance",
        value: metrics.maintenance,
      },
    ],
    total: metrics.total,
  };
}

function compareDevices(a, b, sortBy) {
  if (sortBy === "inspectionRisk") {
    if (a.inspection.sortPriority !== b.inspection.sortPriority) {
      return a.inspection.sortPriority - b.inspection.sortPriority;
    }

    return b.inspection.ageDays - a.inspection.ageDays;
  }

  if (sortBy === "status") {
    return a.status.localeCompare(b.status) || a.name.localeCompare(b.name);
  }

  if (sortBy === "lastInspected") {
    return b.lastInspected.localeCompare(a.lastInspected);
  }

  return a.name.localeCompare(b.name);
}
