import { createModal, removeModal } from "./modal";
import "./styles.css";

class PaymentGateway {
  constructor(options) {
    if (!options || !options.key || !options.orderId) {
      throw new Error("key and orderId are required");
    }

    this.key = options.key;
    this.orderId = options.orderId;
    this.onSuccess = options.onSuccess || function () {};
    this.onFailure = options.onFailure || function () {};
    this.onClose = options.onClose || function () {};

    this.handleMessage = this.handleMessage.bind(this);
  }

  open() {
    createModal(this.orderId);

    window.addEventListener("message", this.handleMessage);
  }

  handleMessage(event) {
    if (!event.data || !event.data.type) return;

    switch (event.data.type) {
      case "payment_success":
        this.onSuccess(event.data.data);
        this.close();
        break;

      case "payment_failed":
        this.onFailure(event.data.data);
        break;

      case "close_modal":
        this.close();
        break;

      default:
        break;
    }
  }

  close() {
    removeModal();
    window.removeEventListener("message", this.handleMessage);
    this.onClose();
  }
}

// Expose globally
window.PaymentGateway = PaymentGateway;

export default PaymentGateway;
