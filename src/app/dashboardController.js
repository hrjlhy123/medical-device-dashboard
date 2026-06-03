import { appConfig } from "../config/appConfig.js";
import {
  addDeviceToList,
  removeDeviceFromList,
  replaceDeviceInList,
} from "../domain/devices/deviceMutations.js";
import { getFilteredDevices } from "../domain/devices/deviceSelectors.js";
import { dashboardEvents } from "../events/dashboardEvents.js";

export function createDashboardController({
  detailLoader,
  documentTarget = document,
  mockSocket,
  renderer,
  repository,
  router,
  store,
  windowTarget = window,
}) {
  const { state } = store;
  const cleanups = [];
  const toastTimers = new Set();
  let isStopped = false;
  let unsubscribeSocket = null;

  const addActivity = ({ title, description, type = "info", source = "app" }) => {
    const activity = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      description,
      source,
      title,
      type,
      timestamp: new Date().toISOString(),
    };

    state.activityLog = [activity, ...state.activityLog].slice(
      0,
      appConfig.activityLimit,
    );

    return activity;
  };

  const addToast = ({ title, message, tone = "info" }) => {
    const toast = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      message,
      title,
      tone,
    };

    state.toasts = [toast, ...state.toasts].slice(0, 4);

    const timerId = windowTarget.setTimeout(() => {
      toastTimers.delete(timerId);

      if (isStopped) {
        return;
      }

      state.toasts = state.toasts.filter((item) => item.id !== toast.id);
      renderer.dismissToast(toast.id);
    }, 5200);

    toastTimers.add(timerId);

    return toast;
  };

  const loadDevices = async () => {
    try {
      state.isLoading = true;
      state.loadError = "";
      state.actionError = "";
      renderer.renderAll(state);

      state.devices = await repository.findAll();

      if (isStopped) {
        return;
      }

      router.apply(state);
      addActivity({
        title: "Inventory loaded",
        description: `${state.devices.length} device records are available locally.`,
        source: "repository",
      });
      addToast({
        title: "Inventory ready",
        message: `${state.devices.length} device records loaded from local storage.`,
        tone: "success",
      });
    } catch (error) {
      state.loadError =
        error instanceof Error
          ? error.message
          : "Something went wrong while loading devices.";
    } finally {
      state.isLoading = false;
      renderer.renderAll(state);
    }
  };

  const selectDevice = async (device) => {
    await detailLoader();

    state.selectedDevice = device;
    state.actionError = "";

    router.write(state);
    renderer.renderPageState(state);
    renderer.renderSelection(state);
  };

  const addDevice = async (device) => {
    try {
      state.actionError = "";
      state.loadError = "";

      const createdDevice = await repository.create(device);

      state.devices = addDeviceToList(state.devices, createdDevice);
      state.selectedDevice = createdDevice;

      addActivity({
        title: "Device added",
        description: `${createdDevice.name} was added to ${createdDevice.location}.`,
        type: "success",
        source: "form",
      });
      addToast({
        title: "Device added",
        message: `${createdDevice.name} is now tracked in inventory.`,
        tone: "success",
      });

      router.write(state);
      renderer.renderAll(state);
    } catch (error) {
      state.actionError =
        error instanceof Error ? error.message : "Failed to add device.";
      renderer.renderAll(state);
    }
  };

  const updateDeviceStatus = async (deviceId, newStatus) => {
    try {
      state.actionError = "";

      const updatedDevice = await repository.updateStatus(deviceId, newStatus);
      state.devices = replaceDeviceInList(state.devices, updatedDevice);

      if (state.selectedDevice && String(state.selectedDevice.id) === String(deviceId)) {
        state.selectedDevice = updatedDevice;
      }

      addActivity({
        title: "Status updated",
        description: `${updatedDevice.name} is now ${updatedDevice.status}.`,
        type: "status",
        source: "detail-panel",
      });
      addToast({
        title: "Status updated",
        message: `${updatedDevice.name} changed to ${updatedDevice.status}.`,
        tone: "info",
      });

      renderer.renderAll(state);
    } catch (error) {
      state.actionError =
        error instanceof Error ? error.message : "Failed to update device status.";
      renderer.renderAll(state);
    }
  };

  const deleteDevice = async (deviceId) => {
    try {
      state.actionError = "";

      const deletedDevice = state.devices.find(
        (device) => String(device.id) === String(deviceId),
      );

      await repository.delete(deviceId);

      state.devices = removeDeviceFromList(state.devices, deviceId);

      if (state.selectedDevice && String(state.selectedDevice.id) === String(deviceId)) {
        state.selectedDevice = null;
        router.write(state, { replace: true });
      }

      addActivity({
        title: "Device deleted",
        description: deletedDevice
          ? `${deletedDevice.name} was removed from inventory.`
          : "A device was removed from inventory.",
        type: "warning",
        source: "detail-panel",
      });
      addToast({
        title: "Device removed",
        message: deletedDevice
          ? `${deletedDevice.name} was removed from inventory.`
          : "Device was removed from inventory.",
        tone: "warning",
      });

      renderer.renderAll(state);
    } catch (error) {
      state.actionError =
        error instanceof Error ? error.message : "Failed to delete device.";
      renderer.renderAll(state);
    }
  };

  const applySocketEvent = (socketEvent) => {
    if (socketEvent.type !== "device-status-updated") {
      return;
    }

    const updatedDevice = socketEvent.device;

    state.devices = replaceDeviceInList(state.devices, updatedDevice);

    if (
      state.selectedDevice &&
      String(state.selectedDevice.id) === String(updatedDevice.id)
    ) {
      state.selectedDevice = updatedDevice;
    }

    state.connection = {
      lastEventAt: socketEvent.receivedAt,
      message: `${updatedDevice.name} changed to ${updatedDevice.status}`,
      status: "online",
    };

    const activity = addActivity({
      title: "Mock socket update",
      description: `${updatedDevice.name} changed to ${updatedDevice.status}.`,
      type: "realtime",
      source: socketEvent.source,
    });
    const toast = addToast({
      title: "Live status update",
      message: `${updatedDevice.name} changed to ${updatedDevice.status}.`,
      tone: "realtime",
    });

    renderer.renderRealtimeUpdate(state, {
      activity,
      toast,
      updatedDevice,
    });
  };

  const bindEvents = () => {
    const handleFilterChange = (event) => {
      state.riskFilter = event.detail.riskFilter;
      state.searchText = event.detail.searchText;
      state.sortBy = event.detail.sortBy;
      state.statusFilter = event.detail.statusFilter;

      const selectedDeviceVisible =
        state.selectedDevice &&
        getFilteredDevices(state.devices, {
          riskFilter: state.riskFilter,
          searchText: state.searchText,
          sortBy: state.sortBy,
          statusFilter: state.statusFilter,
        }).some((device) => String(device.id) === String(state.selectedDevice.id));

      if (!selectedDeviceVisible) {
        state.selectedDevice = null;
      }

      router.write(state, { replace: true });
      renderer.renderFilters(state);
      renderer.renderFilteredDevices(state);
    };

    const handleAddDevice = (event) => {
      addDevice(event.detail.device);
    };

    const handleSelectDevice = async (event) => {
      await selectDevice(event.detail.device);
    };

    const handleStatusChange = (event) => {
      updateDeviceStatus(event.detail.deviceId, event.detail.status);
    };

    const handleDeleteDevice = (event) => {
      deleteDevice(event.detail.deviceId);
    };

    const handleDismissToast = (event) => {
      state.toasts = state.toasts.filter((toast) => toast.id !== event.detail.toastId);
      renderer.dismissToast(event.detail.toastId);
    };

    const handlePopState = () => {
      router.apply(state);
      renderer.renderAll(state);
    };

    documentTarget.addEventListener(dashboardEvents.filterChange, handleFilterChange);
    documentTarget.addEventListener(dashboardEvents.addDevice, handleAddDevice);
    documentTarget.addEventListener(dashboardEvents.selectDevice, handleSelectDevice);
    documentTarget.addEventListener(dashboardEvents.statusChange, handleStatusChange);
    documentTarget.addEventListener(dashboardEvents.deleteDevice, handleDeleteDevice);
    documentTarget.addEventListener(dashboardEvents.dismissToast, handleDismissToast);
    windowTarget.addEventListener("popstate", handlePopState);

    cleanups.push(
      () => documentTarget.removeEventListener(dashboardEvents.filterChange, handleFilterChange),
      () => documentTarget.removeEventListener(dashboardEvents.addDevice, handleAddDevice),
      () => documentTarget.removeEventListener(dashboardEvents.selectDevice, handleSelectDevice),
      () => documentTarget.removeEventListener(dashboardEvents.statusChange, handleStatusChange),
      () => documentTarget.removeEventListener(dashboardEvents.deleteDevice, handleDeleteDevice),
      () => documentTarget.removeEventListener(dashboardEvents.dismissToast, handleDismissToast),
      () => windowTarget.removeEventListener("popstate", handlePopState),
    );
  };

  return {
    async start() {
      isStopped = false;
      bindEvents();
      state.connection = {
        lastEventAt: null,
        message: "Mock socket starting",
        status: "connecting",
      };
      renderer.renderAll(state);

      await detailLoader();
      await loadDevices();

      if (isStopped) {
        return;
      }

      unsubscribeSocket = mockSocket.subscribe(applySocketEvent);
      state.connection = {
        lastEventAt: new Date().toISOString(),
        message: "Mock socket connected",
        status: "online",
      };
      renderer.renderAll(state);
    },

    stop() {
      isStopped = true;

      if (unsubscribeSocket) {
        unsubscribeSocket();
        unsubscribeSocket = null;
      }

      cleanups.splice(0).forEach((cleanup) => cleanup());
      toastTimers.forEach((timerId) => windowTarget.clearTimeout(timerId));
      toastTimers.clear();
    },
  };
}
