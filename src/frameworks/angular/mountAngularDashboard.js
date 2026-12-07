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
import { createDashboardMarkup } from "../shared/dashboardMarkup.js";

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
  template: createDashboardMarkup(),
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
