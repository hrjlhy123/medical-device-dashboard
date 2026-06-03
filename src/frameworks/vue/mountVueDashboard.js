import { createApp, h, onBeforeUnmount, onMounted, ref } from "vue";
import { createDashboardApp } from "../../app/createDashboardApp.js";

function createVueDashboardShell(shellRef) {
  return h("div", { ref: shellRef }, [
    h("header", { class: "app-header" }, [
      h("dashboard-hero"),
      h("architecture-switcher"),
    ]),
    h("engineering-evidence"),
    h("operations-overview"),
    h("device-filter"),
    h("connection-status"),
    h("device-form"),
    h("p", { class: "loading-state", id: "loading-state" }, "Loading devices..."),
    h("p", { class: "error-state", hidden: true, id: "error-state" }),
    h(
      "section",
      { class: "dashboard-layout", hidden: true, id: "dashboard-layout" },
      [
        h("device-list"),
        h("aside", { class: "side-panel" }, [
          h("device-detail"),
          h("inspection-queue"),
          h("activity-feed"),
        ]),
      ],
    ),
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
