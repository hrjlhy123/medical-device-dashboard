import { createApp, h, onBeforeUnmount, onMounted, ref } from "vue";
import { createDashboardApp } from "../../app/createDashboardApp.js";

function createVueDashboardShell(shellRef) {
  return h("div", { ref: shellRef }, [
    h("header", { class: "project-header" }, [
      h("span", { class: "project-name" }, [
        h("span", { class: "project-mark", "aria-hidden": true }),
        " Frontend practice project",
      ]),
      h("architecture-switcher"),
      h("a", { class: "notes-link", href: "#project-notes" }, [
        "Project notes ",
        h("span", { "aria-hidden": true }, "↓"),
      ]),
    ]),
    h("dashboard-hero"),
    h("dl", { class: "inventory-summary", id: "inventory-summary", "aria-label": "Inventory summary" }, [
      h("div", [h("dt", "Devices registered"), h("dd", { "data-metric": "total" }, "—")]),
      h("div", [h("dt", "Available"), h("dd", { "data-metric": "available" }, "—")]),
      h("div", [h("dt", "Inspections due soon"), h("dd", { "data-metric": "due-soon" }, "—")]),
      h("div", [h("dt", "Overdue inspections"), h("dd", { "data-metric": "overdue" }, "—")]),
    ]),
    h("section", { class: "inventory", "aria-labelledby": "inventory-title" }, [
      h("div", { class: "inventory-heading" }, [
        h("h2", { id: "inventory-title" }, "Inventory"),
        h("device-form"),
      ]),
      h("p", { class: "loading-state", id: "loading-state", role: "status" }, "Loading devices…"),
      h("p", { class: "error-state", hidden: true, id: "error-state", role: "alert" }),
      h("div", { class: "dashboard-layout", hidden: true, id: "dashboard-layout" }, [
        h("div", { class: "device-workspace" }, [
          h("device-filter"),
          h("device-list"),
        ]),
        h("aside", { class: "side-panel", "aria-label": "Equipment details and activity" }, [
          h("device-detail", { id: "selected-device", tabindex: -1 }),
          h("inspection-queue"),
          h("connection-status"),
          h("activity-feed"),
        ]),
        h("operations-overview"),
      ]),
    ]),
    h("footer", { class: "project-notes", id: "project-notes" }, [h("engineering-evidence")]),
    h("toast-stack"),
  ]);
}

const VueDashboard = {
  props: {
    mode: {
      default: "vue",
      type: String,
    },
  },
  setup(props) {
    const shellRef = ref(null);
    let app = null;

    onMounted(() => {
      app = createDashboardApp({
        architectureMode: props.mode,
        root: shellRef.value,
      });

      app.start();
    });

    onBeforeUnmount(() => {
      if (app) {
        app.stop();
      }
    });

    return () => createVueDashboardShell(shellRef);
  },
};

export async function mountVueDashboard(root, { mode = "vue" } = {}) {
  const vueApp = createApp(VueDashboard, { mode });
  vueApp.mount(root);

  return () => {
    vueApp.unmount();
    root.replaceChildren();
  };
}
