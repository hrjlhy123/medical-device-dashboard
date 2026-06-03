import { appConfig } from "../config/appConfig.js";
import { DEVICE_STATUSES } from "../domain/devices/deviceConstants.js";

const cloneDevice = (device) => ({ ...device });

export function createMockDeviceSocket(storage) {
  return {
    subscribe(callback) {
      const intervalId = window.setInterval(() => {
        const devices = storage.readDevices();

        if (devices.length === 0) {
          return;
        }

        const deviceIndex = Math.floor(Math.random() * devices.length);
        const device = devices[deviceIndex];
        const nextStatuses = DEVICE_STATUSES.filter(
          (status) => status !== device.status,
        );
        const nextStatus =
          nextStatuses[Math.floor(Math.random() * nextStatuses.length)] ||
          device.status;
        const updatedDevice = {
          ...device,
          status: nextStatus,
        };

        devices[deviceIndex] = updatedDevice;
        storage.writeDevices(devices);

        callback({
          type: "device-status-updated",
          device: cloneDevice(updatedDevice),
          receivedAt: new Date().toISOString(),
          source: "mock-socket",
        });
      }, appConfig.mockSocketIntervalMs);

      return () => {
        window.clearInterval(intervalId);
      };
    },
  };
}
