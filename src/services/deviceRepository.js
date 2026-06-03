import { appConfig } from "../config/appConfig.js";
import { createLocalDeviceStorage } from "../storage/localDeviceStorage.js";
import { delay } from "../utils/delay.js";

const cloneDevice = (device) => ({ ...device });

export function createDeviceRepository(storage = createLocalDeviceStorage()) {
  return {
    async findAll() {
      await delay(appConfig.latency.readMs);
      return storage.readDevices().map(cloneDevice);
    },

    async create(device) {
      await delay(appConfig.latency.writeMs);

      const devices = storage.readDevices();
      const createdDevice = {
        ...device,
        id: Number(device.id) || Date.now(),
      };

      storage.writeDevices([...devices, createdDevice]);
      return cloneDevice(createdDevice);
    },

    async updateStatus(deviceId, status) {
      await delay(appConfig.latency.writeMs);

      const devices = storage.readDevices();
      const updatedDevices = devices.map((device) =>
        String(device.id) === String(deviceId) ? { ...device, status } : device,
      );
      const updatedDevice = updatedDevices.find(
        (device) => String(device.id) === String(deviceId),
      );

      if (!updatedDevice) {
        throw new Error("Device not found.");
      }

      storage.writeDevices(updatedDevices);
      return cloneDevice(updatedDevice);
    },

    async delete(deviceId) {
      await delay(appConfig.latency.writeMs);

      const devices = storage.readDevices();
      const updatedDevices = devices.filter(
        (device) => String(device.id) !== String(deviceId),
      );

      if (updatedDevices.length === devices.length) {
        throw new Error("Device not found.");
      }

      storage.writeDevices(updatedDevices);

      return {
        success: true,
      };
    },
  };
}
