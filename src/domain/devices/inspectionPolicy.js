const DAY_IN_MS = 24 * 60 * 60 * 1000;
const DUE_SOON_DAYS = 30;
const OVERDUE_DAYS = 45;

export function getInspectionAgeDays(lastInspected, today = new Date()) {
  const inspectedDate = new Date(`${lastInspected}T00:00:00`);

  if (Number.isNaN(inspectedDate.getTime())) {
    return null;
  }

  return Math.max(0, Math.floor((today - inspectedDate) / DAY_IN_MS));
}

export function getInspectionState(device, today = new Date()) {
  const ageDays = getInspectionAgeDays(device.lastInspected, today);

  if (ageDays === null) {
    return {
      ageDays: null,
      label: "Unknown",
      severity: "unknown",
      sortPriority: 3,
    };
  }

  if (ageDays >= OVERDUE_DAYS) {
    return {
      ageDays,
      label: "Overdue",
      severity: "critical",
      sortPriority: 0,
    };
  }

  if (ageDays >= DUE_SOON_DAYS) {
    return {
      ageDays,
      label: "Due Soon",
      severity: "warning",
      sortPriority: 1,
    };
  }

  return {
    ageDays,
    label: "Current",
    severity: "healthy",
    sortPriority: 2,
  };
}

export function decorateDevice(device, today = new Date()) {
  const inspection = getInspectionState(device, today);

  return {
    ...device,
    inspection,
  };
}
