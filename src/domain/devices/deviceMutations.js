export function addDeviceToList(devices, device) {
  return [...devices, device];
}

export function replaceDeviceInList(devices, updatedDevice) {
  return devices.map((device) =>
    String(device.id) === String(updatedDevice.id) ? updatedDevice : device,
  );
}

export function removeDeviceFromList(devices, deviceId) {
  return devices.filter((device) => String(device.id) !== String(deviceId));
}
