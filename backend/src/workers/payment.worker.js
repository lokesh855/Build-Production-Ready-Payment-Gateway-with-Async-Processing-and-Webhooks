const { Worker } = require("bullmq");
const { Payment } = require("../models");
const { enqueueWebhook } = require("../services/webhookService");
const connection = require("../config/redis");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

new Worker(
  "payment-queue",
  async (job) => {
    const { paymentId } = job.data;

    // 1. Fetch payment
    const payment = await Payment.findByPk(paymentId);
    if (!payment) throw new Error("Payment not found");

    // 2. Processing delay
    const isTest = process.env.TEST_MODE === "true";
    const delay = isTest
      ? Number(process.env.TEST_PROCESSING_DELAY || 1000)
      : Math.floor(Math.random() * 5000) + 5000;

    await sleep(delay);

    // 3. Determine outcome
    let isSuccess;
    if (isTest) {
      isSuccess = process.env.TEST_PAYMENT_SUCCESS !== "false";
    } else {
      const rand = Math.random();
      isSuccess =
        payment.method === "upi" ? rand <= 0.9 : rand <= 0.95;
    }

    // 4. Update payment
    if (isSuccess) {
      await payment.update({ status: "success" });
    } else {
      await payment.update({
        status: "failed",
        error_code: "PAYMENT_FAILED",
        error_description: "Payment could not be processed",
      });
    }

    // 5. CREATE webhook log + enqueue job
    await enqueueWebhook({
      merchantId: payment.merchant_id,
      event: isSuccess ? "payment.success" : "payment.failed",
      payload: {
        payment: payment.toJSON(),
      },
    });

    return { status: payment.status };
  },
  { connection }
);
