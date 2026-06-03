import { getArchitectureMode } from "../architectures/architectureRegistry.js";
import { dashboardEvents } from "../events/dashboardEvents.js";
import { registerComponents } from "../registerComponents.js";
import { mountDashboardMode } from "./mountDashboardMode.js";

function readModeFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return getArchitectureMode(params.get("arch") || "vanilla").id;
}

function writeModeToUrl(mode) {
  const url = new URL(window.location.href);

  if (mode === "vanilla") {
    url.searchParams.delete("arch");
  } else {
    url.searchParams.set("arch", mode);
  }

  window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
}

export function createArchitectureHost({
  documentTarget = document,
  root,
  windowTarget = window,
} = {}) {
  registerComponents();

  let activeCleanup = null;
  let activeMode = readModeFromUrl();
  let switchRequestId = 0;

  const switchMode = async (mode, { syncUrl = true } = {}) => {
    const nextMode = getArchitectureMode(mode).id;

    if (activeCleanup && nextMode === activeMode) {
      return;
    }

    switchRequestId += 1;
    const requestId = switchRequestId;

    if (activeCleanup) {
      activeCleanup();
      activeCleanup = null;
    }

    activeMode = nextMode;

    if (syncUrl) {
      writeModeToUrl(nextMode);
    }

    root.innerHTML = `<p class="loading-state">Loading ${getArchitectureMode(nextMode).label}...</p>`;

    const cleanup = await mountDashboardMode(root, nextMode);

    if (requestId !== switchRequestId) {
      cleanup();
      return;
    }

    activeCleanup = cleanup;
  };

  const handleArchitectureChange = (event) => {
    switchMode(event.detail.mode);
  };

  const handlePopState = () => {
    const nextMode = readModeFromUrl();

    if (nextMode !== activeMode) {
      switchMode(nextMode, { syncUrl: false });
    }
  };

  return {
    start() {
      documentTarget.addEventListener(
        dashboardEvents.architectureChange,
        handleArchitectureChange,
      );
      windowTarget.addEventListener("popstate", handlePopState);
      switchMode(activeMode, { syncUrl: false });
    },

    stop() {
      documentTarget.removeEventListener(
        dashboardEvents.architectureChange,
        handleArchitectureChange,
      );
      windowTarget.removeEventListener("popstate", handlePopState);

      if (activeCleanup) {
        activeCleanup();
        activeCleanup = null;
      }
    },
  };
}
