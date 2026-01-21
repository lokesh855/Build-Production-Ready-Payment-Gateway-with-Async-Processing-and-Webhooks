const axios = require("axios");
const crypto = require("crypto");
const { Worker } = require("bullmq");
const { WebhookLog, Merchant } = require("../models");
const { getNextRetryTime } = require("../utils/webhookRetry");
const { webhookQueue } = require("../queues/webhookQueue");
const connection = require("../config/redis");

new Worker(
  "webhook-queue",
  async (job) => {
    const { merchantId, payload, webhookLogId } = job.data;

    const log = await WebhookLog.findByPk(webhookLogId);
    if (!log) return;

    const merchant = await Merchant.findByPk(merchantId);
    if (!merchant || !merchant.webhook_url) {
      await log.update({ status: "success" });
      return;
    }

    // Generate signature
    const signature = crypto
      .createHmac("sha256", merchant.webhook_secret || "")
      .update(JSON.stringify(payload))
      .digest("hex");

    try {
      const res = await axios.post(
        merchant.webhook_url,
        payload,
        {
          headers: {
            "Content-Type": "application/json",
            "X-Webhook-Signature": signature,
          },
          timeout: 5000,
        }
      );

      // Success
      await log.update({
        status: "success",
        attempts: log.attempts + 1,
        response_code: res.status,
        response_body: JSON.stringify(res.data),
        last_attempt_at: new Date(),
      });

    } catch (err) {
      const attempts = log.attempts + 1;
      const nextRetryAt = getNextRetryTime(attempts);

      if (!nextRetryAt || attempts >= 5) {
        await log.update({
          status: "failed",
          attempts,
          response_code: err.response?.status || 500,
          response_body: err.message,
          last_attempt_at: new Date(),
        });
        return;
      }

      await log.update({
        status: "pending",
        attempts,
        next_retry_at: nextRetryAt,
        response_code: err.response?.status || 500,
        response_body: err.message,
        last_attempt_at: new Date(),
      });

      // Manual retry with delay
      await webhookQueue.add(
        "send-webhook",
        { merchantId, payload, webhookLogId },
        { delay: nextRetryAt - Date.now() }
      );
    }
  },
  { connection }
);
