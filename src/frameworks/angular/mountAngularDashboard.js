import "zone.js";
import "@angular/compiler";
import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  inject,
} from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { createDashboardApp } from "../../app/createDashboardApp.js";

let activeMode = "angular";

class AngularDashboard {
  hostRef = inject(ElementRef);
  app = null;

  ngAfterViewInit() {
    this.app = createDashboardApp({
      architectureMode: activeMode,
      root: this.hostRef.nativeElement,
    });

    this.app.start();
  }

  ngOnDestroy() {
    if (this.app) {
      this.app.stop();
    }
  }
}

Component({
  selector: "angular-dashboard-root",
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  standalone: true,
  template: `
    <header class="app-header">
      <dashboard-hero></dashboard-hero>
      <architecture-switcher></architecture-switcher>
    </header>

    <engineering-evidence></engineering-evidence>
    <operations-overview></operations-overview>
    <device-filter></device-filter>
    <connection-status></connection-status>
    <device-form></device-form>

    <p class="loading-state" id="loading-state">Loading devices...</p>
    <p class="error-state" id="error-state" hidden></p>

    <section class="dashboard-layout" id="dashboard-layout" hidden>
      <device-list></device-list>
      <aside class="side-panel">
        <device-detail></device-detail>
        <inspection-queue></inspection-queue>
        <activity-feed></activity-feed>
      </aside>
    </section>

    <toast-stack></toast-stack>
  `,
})(AngularDashboard);

export async function mountAngularDashboard(root, { mode = "angular" } = {}) {
  activeMode = mode;
  root.innerHTML = "<angular-dashboard-root></angular-dashboard-root>";

  const appRef = await bootstrapApplication(AngularDashboard);

  return () => {
    appRef.destroy();
    root.replaceChildren();
  };
}
