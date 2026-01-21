const { Worker } = require("bullmq");
const { Refund, Payment } = require("../models");
const { enqueueWebhook } = require("../services/webhookService");
const connection = require("../config/redis");

const randomDelay = () =>
  new Promise((resolve) =>
    setTimeout(resolve, Math.floor(Math.random() * 2000) + 3000)
  );

new Worker(
  "refund-queue",
  async (job) => {
    const { refundId } = job.data;

    // 1. Fetch refund
    const refund = await Refund.findByPk(refundId);
    if (!refund) throw new Error("Refund not found");

    // 2. Fetch payment
    const payment = await Payment.findByPk(refund.payment_id);
    if (!payment) throw new Error("Payment not found");

    if (payment.status !== "success") {
      throw new Error("Payment not refundable");
    }

    // 3. Validate total refunded
    const totalRefunded = await Refund.sum("amount", {
      where: { payment_id: payment.id, status: "processed" },
    });

    if ((totalRefunded || 0) + refund.amount > payment.amount) {
      throw new Error("Refund exceeds payment amount");
    }

    // 4. Process refund
    await randomDelay();

    await refund.update({
      status: "processed",
      processed_at: new Date(),
    });

    // 5. CREATE webhook log + enqueue
    await enqueueWebhook({
      merchantId: refund.merchant_id,
      event: "refund.processed",
      payload: {
        refund: refund.toJSON(),
      },
    });
  },
  { connection }
);
