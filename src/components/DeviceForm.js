import { getAssetPath } from "../utils/assetPath.js";

export class DeviceForm extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: `open` });
  }

  connectedCallback() {
    this.render();
    this.shadowRoot.querySelector(`form`).addEventListener(`submit`, this.handleSubmit);
  }

  disconnectedCallback() {
    const form = this.shadowRoot.querySelector(`form`);

    if (form) {
      form.removeEventListener(`submit`, this.handleSubmit);
    }
  }

  handleSubmit = (event) => {
    event.preventDefault();

    const form = event.currentTarget;

    if (!form.checkValidity()) {
      form.reportValidity()
      return
    }

    const errorElement = this.shadowRoot.querySelector(".form-error");
    const formData = new FormData(form);

    const device = {
      id: Date.now(),
      name: String(formData.get("name") || "").trim(),
      category: String(formData.get("category") || "").trim(),
      status: String(formData.get("status") || "Available"),
      lastInspected: String(formData.get("lastInspected") || ""),
      location: String(formData.get("location") || "").trim(),
    };

    const today = new Date().toISOString().split("T")[0];

    if (device.lastInspected > today) {
      errorElement.textContent = `Last inspected date cannot be in the future.`
      errorElement.hidden = false
      return
    }

    this.dispatchEvent(
      new CustomEvent("device-add", {
        bubbles: true,
        composed: true,
        detail: {
          device,
        },
      }),
    );

    form.reset();
    form.elements.status.value = "Available";
    errorElement.textContent = "";
    errorElement.hidden = true;
  };

  render() {
    this.shadowRoot.innerHTML = /* html */ `
      <link rel="stylesheet" href="${getAssetPath("src/components/DeviceForm.css")}">
      <div class="form-panel">
        <h2>Add New Device</h2>
        <form class="device-form">
          <div class="form-field">
            <label for="device-name">Device Name</label>
            <input
              id="device-name"
              name="name"
              type="text"
              placeholder="e.g. Surgical Light System"
              required
              minlength="2"
              maxlength="80"
            >
          </div>
          <div class="form-field">
            <label for="device-category">Category</label>
            <input
              id="device-category"
              name="category"
              type="text"
              placeholder="e.g. Imaging"
              required
              minlength="2"
              maxlength="50"
            >
          </div>
          <div class="form-field">
            <label for="device-status">Status</label>
            <select id="device-status" name="status" required>
              <option value="Available">Available</option>
              <option value="In Use">In Use</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </div>
          <div class="form-field">
            <label for="device-last-inspected">Last Inspected</label>
            <input 
              id="device-last-inspected" 
              name="lastInspected" 
              type="date" 
              required
            >
          </div>

          <div class="form-field">
            <label for="device-location">Location</label>
            <input
              id="device-location"
              name="location"
              type="text"
              placeholder="e.g. OR Room 3"
              required
              minlength="2"
              maxlength="80"
            >
          </div>

          <p class="form-error" hidden></p>

          <button type="submit">Add Device</button>
        </form>
      </div>
    `;
  }
}
