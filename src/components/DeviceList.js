import deviceListCss from "./DeviceList.css?raw";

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

    this.placeDetailsLink();
  }

  selectDevice(selectedDevice) {
    this._selectedDevice = selectedDevice || null;

    if (!this._hasRenderedShell) {
      this.renderShell();
    }

    this.updateSelectedCards();
    this.placeDetailsLink();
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
    this.placeDetailsLink();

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
      <style>${deviceListCss}</style>
      <div class="device-register">
        <div class="column-labels" aria-hidden="true" hidden>
          <span>Device</span>
          <span>Location</span>
          <span>Status</span>
          <span>Inspection</span>
        </div>
        <div class="device-grid"></div>
        <p class="empty-state">No devices match your filters.</p>
      </div>
    `;

    this._detailsLink = document.createElement("a");
    this._detailsLink.className = "details-link";
    this._detailsLink.href = "#selected-device";
    this._detailsLink.textContent = "View details";

    this._hasRenderedShell = true;
  }

  renderCards() {
    const grid = this.shadowRoot.querySelector(".device-grid");
    const columnLabels = this.shadowRoot.querySelector(".column-labels");
    const emptyState = this.shadowRoot.querySelector(".empty-state");
    grid.replaceChildren();
    columnLabels.hidden = this._devices.length === 0;
    emptyState.hidden = this._devices.length !== 0;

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

  placeDetailsLink() {
    const selectedCard = this.shadowRoot.querySelector("device-card.selected");

    if (!selectedCard) {
      this._detailsLink.remove();
    } else if (selectedCard.nextElementSibling !== this._detailsLink) {
      selectedCard.after(this._detailsLink);
    }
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
