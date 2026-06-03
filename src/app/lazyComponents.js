let deviceDetailLoaded = false;

export async function ensureDeviceDetailLoaded() {
  if (deviceDetailLoaded) {
    return;
  }

  const { DeviceDetail } = await import("../components/DeviceDetail.js");

  if (!customElements.get("device-detail")) {
    customElements.define("device-detail", DeviceDetail);
  }

  deviceDetailLoaded = true;
}
