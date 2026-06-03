import {
  getFilteredDevices,
  getInspectionQueue,
  getOperationalDashboard,
  getSelectedDeviceViewModel,
} from "../domain/devices/deviceSelectors.js";

export function createDashboardRenderer(elements) {
  const getFilteredDeviceView = (state) =>
    getFilteredDevices(state.devices, {
      riskFilter: state.riskFilter,
      searchText: state.searchText,
      sortBy: state.sortBy,
      statusFilter: state.statusFilter,
    });

  const renderArchitecture = (state) => {
    elements.architectureSwitcher.value = state.architectureMode;
    elements.dashboardHero.architecture = state.architectureMode;
  };

  const renderFilters = (state) => {
    elements.deviceFilter.riskFilter = state.riskFilter;
    elements.deviceFilter.searchText = state.searchText;
    elements.deviceFilter.sortBy = state.sortBy;
    elements.deviceFilter.statusFilter = state.statusFilter;
  };

  const renderPageState = (state) => {
    elements.loadingState.hidden = !state.isLoading;
    elements.errorState.hidden = !state.loadError && !state.actionError;
    elements.dashboardLayout.hidden = state.isLoading || Boolean(state.loadError);

    if (state.loadError || state.actionError) {
      elements.errorState.textContent = state.loadError || state.actionError;
    }
  };

  const renderDevices = (state) => {
    if (state.isLoading || state.loadError) {
      return;
    }

    elements.deviceList.update({
      devices: getFilteredDeviceView(state),
      selectedDevice: state.selectedDevice,
    });

    if (customElements.get("device-detail")) {
      elements.deviceDetail.device = getSelectedDeviceViewModel(state.selectedDevice);
    }
  };

  const renderFilteredDevices = (state) => {
    if (state.isLoading || state.loadError) {
      return;
    }

    elements.deviceList.update({
      devices: getFilteredDeviceView(state),
      selectedDevice: state.selectedDevice,
    });

    if (customElements.get("device-detail")) {
      elements.deviceDetail.device = getSelectedDeviceViewModel(state.selectedDevice);
    }
  };

  const renderSelection = (state) => {
    elements.deviceList.selectDevice(state.selectedDevice);

    if (customElements.get("device-detail")) {
      elements.deviceDetail.device = getSelectedDeviceViewModel(state.selectedDevice);
    }
  };

  const renderOperations = (state) => {
    elements.connectionStatus.connection = state.connection;
    elements.activityFeed.entries = state.activityLog;
    elements.inspectionQueue.items = getInspectionQueue(state.devices);
    elements.operationsOverview.dashboard = getOperationalDashboard(state.devices);
    elements.toastStack.toasts = state.toasts;
  };

  const renderRealtimeUpdate = (state, { activity, toast, updatedDevice } = {}) => {
    const visibleDevices = getFilteredDeviceView(state);
    const visibleUpdatedDevice = updatedDevice
      ? visibleDevices.find((device) => String(device.id) === String(updatedDevice.id))
      : null;

    if (
      visibleUpdatedDevice &&
      elements.deviceList.patchDevice(visibleUpdatedDevice, state.selectedDevice)
    ) {
      if (
        state.selectedDevice &&
        String(state.selectedDevice.id) === String(visibleUpdatedDevice.id) &&
        customElements.get("device-detail")
      ) {
        elements.deviceDetail.device = getSelectedDeviceViewModel(state.selectedDevice);
      }
    } else {
      renderFilteredDevices(state);
    }

    elements.connectionStatus.connection = state.connection;

    if (activity) {
      elements.activityFeed.prependEntry(activity, state.activityLog);
    } else {
      elements.activityFeed.entries = state.activityLog;
    }

    if (toast) {
      elements.toastStack.showToast(toast);
    } else {
      elements.toastStack.toasts = state.toasts;
    }
  };

  const dismissToast = (toastId) => {
    elements.toastStack.removeToast(toastId);
  };

  return {
    renderAll(state) {
      renderArchitecture(state);
      renderFilters(state);
      renderPageState(state);
      renderDevices(state);
      renderOperations(state);
    },
    dismissToast,
    renderArchitecture,
    renderDevices,
    renderFilteredDevices,
    renderFilters,
    renderOperations,
    renderPageState,
    renderRealtimeUpdate,
    renderSelection,
  };
}
