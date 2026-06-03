import { angularArchitecture } from "./angular/angularArchitecture.js";
import { reactArchitecture } from "./react/reactArchitecture.js";
import { vanillaArchitecture } from "./vanilla/vanillaArchitecture.js";
import { vueArchitecture } from "./vue/vueArchitecture.js";

export const architectureModes = [
  vanillaArchitecture,
  reactArchitecture,
  vueArchitecture,
  angularArchitecture,
];

export function getArchitectureMode(modeId) {
  return (
    architectureModes.find((architecture) => architecture.id === modeId) ||
    vanillaArchitecture
  );
}
