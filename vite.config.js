import { defineConfig } from "vite";

export default defineConfig({
  base: "/medical/",
  server: {
    allowedHosts: ["hrjlhy.com", "www.hrjlhy.com"],
    host: "0.0.0.0",
    port: 3001,
  },
  preview: {
    allowedHosts: ["hrjlhy.com", "www.hrjlhy.com"],
    host: "0.0.0.0",
    port: 3001,
  },
});
