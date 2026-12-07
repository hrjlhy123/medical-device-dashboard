import { createDashboardController } from "./dashboardController.js";
import { createDashboardRenderer } from "./dashboardRenderer.js";
import { ensureDeviceDetailLoaded } from "./lazyComponents.js";
import { createMockDeviceSocket } from "../services/mockDeviceSocket.js";
import { createDeviceRepository } from "../services/deviceRepository.js";
import { createLocalDeviceStorage } from "../storage/localDeviceStorage.js";
import { createStore } from "../state/createStore.js";
import { createUrlState } from "../routing/urlState.js";
import { registerComponents } from "../registerComponents.js";

export function createDashboardApp({ architectureMode = "vanilla", root = document } = {}) {
  registerComponents();

  const storage = createLocalDeviceStorage();
  const repository = createDeviceRepository(storage);
  const mockSocket = createMockDeviceSocket(storage);
  const router = createUrlState();

  const store = createStore(
    {
      actionError: "",
      activityLog: [],
      architectureMode,
      connection: {
        lastEventAt: null,
        message: "Waiting to start",
        status: "offline",
      },
      devices: [],
      isLoading: true,
      loadError: "",
      riskFilter: "All",
      searchText: "",
      selectedDevice: null,
      sortBy: "inspectionRisk",
      statusFilter: "All",
      toasts: [],
    },
    ({ key, oldValue, value }) => {
      console.log("state changed:", key, oldValue, "->", value);
    },
  );

  const elements = {
    activityFeed: root.querySelector("activity-feed"),
    architectureSwitcher: root.querySelector("architecture-switcher"),
    connectionStatus: root.querySelector("connection-status"),
    dashboardLayout: root.querySelector("#dashboard-layout"),
    deviceDetail: root.querySelector("device-detail"),
    deviceFilter: root.querySelector("device-filter"),
    deviceForm: root.querySelector("device-form"),
    deviceList: root.querySelector("device-list"),
    engineeringEvidence: root.querySelector("engineering-evidence"),
    errorState: root.querySelector("#error-state"),
    inspectionQueue: root.querySelector("inspection-queue"),
    inventorySummary: root.querySelector("#inventory-summary"),
    loadingState: root.querySelector("#loading-state"),
    operationsOverview: root.querySelector("operations-overview"),
    toastStack: root.querySelector("toast-stack"),
  };

  const renderer = createDashboardRenderer(elements);

  return createDashboardController({
    detailLoader: ensureDeviceDetailLoaded,
    mockSocket,
    renderer,
    repository,
    router,
    store,
    documentTarget: root,
  });
}
