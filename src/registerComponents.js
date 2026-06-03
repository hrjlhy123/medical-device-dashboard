import { DashboardHero } from "./components/DashboardHero.js";
import { DeviceFilter } from "./components/DeviceFilter.js";
import { DeviceForm } from "./components/DeviceForm.js";
import { DeviceList } from "./components/DeviceList.js";
import { DeviceCard } from "./components/DeviceCard.js";
import { ActivityFeed } from "./components/ActivityFeed.js";
import { ConnectionStatus } from "./components/ConnectionStatus.js";
import { OperationsOverview } from "./components/OperationsOverview.js";
import { InspectionQueue } from "./components/InspectionQueue.js";
import { ToastStack } from "./components/ToastStack.js";
import { ArchitectureSwitcher } from "./components/ArchitectureSwitcher.js";
import { EngineeringEvidence } from "./components/EngineeringEvidence.js";
// import { DeviceDetail } from "./components/DeviceDetail.js";

const defineCustomElement = (name, elementClass) => {
    if (!customElements.get(name)) {
        customElements.define(name, elementClass)
    }
}

export function registerComponents() {
  defineCustomElement("dashboard-hero", DashboardHero);
  defineCustomElement("device-filter", DeviceFilter);
  defineCustomElement("device-form", DeviceForm);
  defineCustomElement("device-list", DeviceList);
  defineCustomElement("device-card", DeviceCard);
  defineCustomElement("activity-feed", ActivityFeed);
  defineCustomElement("connection-status", ConnectionStatus);
  defineCustomElement("operations-overview", OperationsOverview);
  defineCustomElement("inspection-queue", InspectionQueue);
  defineCustomElement("toast-stack", ToastStack);
  defineCustomElement("architecture-switcher", ArchitectureSwitcher);
  defineCustomElement("engineering-evidence", EngineeringEvidence);
//   defineCustomElement("device-detail", DeviceDetail);
}
