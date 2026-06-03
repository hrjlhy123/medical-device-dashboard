import { appConfig } from "../config/appConfig.js";
import { initialDevices } from "../data/devices.js";

const cloneDevice = (device) => ({ ...device });

export function createLocalDeviceStorage(storage = window.localStorage) {
  const storageKey = appConfig.storageKeys.devices;

  const writeDevices = (devices) => {
    storage.setItem(storageKey, JSON.stringify(devices));
  };

  const readDevices = () => {
    const savedDevices = storage.getItem(storageKey);

    if (!savedDevices) {
      const devices = initialDevices.map(cloneDevice);
      writeDevices(devices);
      return devices;
    }

    return JSON.parse(savedDevices);
  };

  return {
    readDevices,
    writeDevices,
  };
}
