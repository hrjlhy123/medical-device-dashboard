import { findDeviceById } from "../domain/devices/deviceSelectors.js";
import { getArchitectureMode } from "../architectures/architectureRegistry.js";

export function createUrlState() {
  return {
    write(state, { replace = false } = {}) {
      const params = new URLSearchParams();

      if (state.architectureMode && state.architectureMode !== "vanilla") {
        params.set("arch", state.architectureMode);
      }

      if (state.searchText) {
        params.set("search", state.searchText);
      }

      if (state.statusFilter !== "All") {
        params.set("status", state.statusFilter);
      }

      if (state.riskFilter !== "All") {
        params.set("risk", state.riskFilter);
      }

      if (state.sortBy !== "inspectionRisk") {
        params.set("sort", state.sortBy);
      }

      if (state.selectedDevice) {
        params.set("selected", String(state.selectedDevice.id));
      }

      const queryString = params.toString();
      const { pathname, hash } = window.location;
      const nextUrl = queryString ? `${pathname}?${queryString}${hash}` : `${pathname}${hash}`;

      if (replace) {
        history.replaceState(null, "", nextUrl);
      } else {
        history.pushState(null, "", nextUrl);
      }
    },

    apply(state) {
      const params = new URLSearchParams(window.location.search);
      const selectedId = params.get("selected");

      state.architectureMode = getArchitectureMode(params.get("arch") || "vanilla").id;
      state.searchText = params.get("search") || "";
      state.statusFilter = params.get("status") || "All";
      state.riskFilter = params.get("risk") || "All";
      state.sortBy = params.get("sort") || "inspectionRisk";
      state.selectedDevice = selectedId
        ? findDeviceById(state.devices, selectedId)
        : null;
    },
  };
}
