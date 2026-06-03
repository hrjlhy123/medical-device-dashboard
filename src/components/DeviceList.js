import { getAssetPath } from "../utils/assetPath.js";

export class DeviceList extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: `open` });
    this._devices = [];
    this._selectedDevice = null;
    this._hasRenderedShell = false;
  }

  update({ devices, selectedDevice }) {
    const nextDevices = Array.isArray(devices) ? devices : [];
    const devicesChanged = !this.areSameDeviceList(this._devices, nextDevices);

    this._devices = nextDevices
    this._selectedDevice = selectedDevice || null

    if (!this._hasRenderedShell) {
      this.renderShell();
    }

    if (devicesChanged) {
      this.renderCards();
    } else {
      this.updateCards();
    }
  }

  selectDevice(selectedDevice) {
    this._selectedDevice = selectedDevice || null;

    if (!this._hasRenderedShell) {
      this.renderShell();
    }

    this.updateSelectedCards();
  }

  patchDevice(updatedDevice, selectedDevice) {
    if (!updatedDevice) {
      return false;
    }

    const deviceIndex = this._devices.findIndex(
      (device) => String(device.id) === String(updatedDevice.id),
    );

    if (deviceIndex === -1) {
      return false;
    }

    const cards = [...this.shadowRoot.querySelectorAll("device-card")];
    const card = cards.find(
      (currentCard) => String(currentCard.device?.id) === String(updatedDevice.id),
    );

    if (!card) {
      return false;
    }

    this._devices = this._devices.map((device) =>
      String(device.id) === String(updatedDevice.id) ? updatedDevice : device,
    );
    this._selectedDevice = selectedDevice || null;

    card.update({
      device: updatedDevice,
      selected: this._selectedDevice?.id === updatedDevice.id,
    });

    return true;
  }

  connectedCallback() {
    // this.className = "device-grid";
    this.renderShell();
    this.shadowRoot.addEventListener(`click`, this.handleListClick)
    this.shadowRoot.addEventListener(`keydown`, this.handleListKeyDown)
  }

  disconnectedCallback() {
    this.shadowRoot.removeEventListener(`click`, this.handleListClick)
    this.shadowRoot.removeEventListener(`keydown`, this.handleListKeyDown)
  }

  areSameDeviceList(previousDevices, nextDevices) {
    if (previousDevices.length !== nextDevices.length) {
      return false;
    }

    return previousDevices.every((device, index) => {
      const nextDevice = nextDevices[index];

      return (
        device.id === nextDevice.id
      );
    });
  }

  renderShell() {
    if (this._hasRenderedShell) {
      return;
    }

    this.shadowRoot.innerHTML = /* html */ `
      <link rel="stylesheet" href="${getAssetPath("src/components/DeviceList.css")}">
      <div class="device-grid"></div>
    `;

    this._hasRenderedShell = true;
  }

  renderCards() {
    const grid = this.shadowRoot.querySelector(".device-grid");
    grid.innerHTML = "";

    if (this._devices.length === 0) {
      const emptyState = document.createElement("p");
      emptyState.className = "empty-state";
      emptyState.textContent = "No devices match your search.";
      grid.append(emptyState);
      return;
    }

    this._devices.forEach((device) => {
      const card = document.createElement("device-card");

      card.update({
        device,
        selected: this._selectedDevice?.id === device.id,
      });

      grid.append(card);
    });
  }

  updateSelectedCards() {
    const cards = this.shadowRoot.querySelectorAll("device-card");

    cards.forEach((card) => {
      card.selected = this._selectedDevice?.id === card.device?.id;
    });
  }

  updateCards() {
    const cards = this.shadowRoot.querySelectorAll("device-card");

    cards.forEach((card, index) => {
      const device = this._devices[index];

      if (!device) {
        return;
      }

      card.update({
        device,
        selected: this._selectedDevice?.id === device.id,
      });
    });
  }

  handleListClick = (event) => {
    const card = event.target.closest(`device-card`)

    if (!card || !this.shadowRoot.contains(card)) return

    this.selectCard(card)
  }

  handleListKeyDown = (event) => {
    if (event.key != `Enter` && event.key != ` `) return

    const card = event.target.closest(`device-card`)

    if (!card || !this.shadowRoot.contains(card)) return

    event.preventDefault()
    this.selectCard(card)
  }

  selectCard(card) {
    if (!card.device) return

    this.dispatchEvent(
      new CustomEvent("device-select", {
        bubbles: true,
        composed: true,
        detail: {
          device: card.device,
        },
      }),
    );
  }
}
