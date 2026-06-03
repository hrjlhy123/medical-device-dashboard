import { createArchitectureHost } from "./frameworks/architectureHost.js";

const architectureRoot = document.querySelector("#architecture-root");
const architectureHost = createArchitectureHost({
  root: architectureRoot,
});

architectureHost.start();
