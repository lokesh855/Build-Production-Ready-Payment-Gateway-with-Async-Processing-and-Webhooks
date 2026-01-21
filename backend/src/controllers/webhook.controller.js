const { WebhookLog } = require("../models");
const crypto = require("crypto");
const { enqueueDeliverWebhookJob } = require("../jobs/queue.js");


exports.listWebhookLogs = async (req, res) => {
  try {
    const merchantId = req.merchant.id;

    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const offset = parseInt(req.query.offset) || 0;

    const { rows, count } = await WebhookLog.findAndCountAll({
      where: { merchant_id: merchantId },
      limit,
      offset,
      order: [["created_at", "DESC"]],
      attributes: [
        "id",
        "event",
        "status",
        "attempts",
        "created_at",
        "last_attempt_at",
        "response_code"
      ]
    });

    return res.status(200).json({
      data: rows,
      total: count,
      limit,
      offset
    });
  } catch (err) {
    console.error("List Webhook Logs Error:", err);
    return res.status(500).json({
      error: {
        code: "INTERNAL_SERVER_ERROR",
        description: "Something went wrong"
      }
    });
  }
};


exports.getWebhookConfig = async (req, res) => {
  const merchant = req.merchant;

  res.json({
    webhook_url: merchant.webhook_url || "",
    webhook_secret: merchant.webhook_secret || "",
  });
};



exports.saveWebhookConfig = async (req, res) => {
  const merchant = req.merchant;
  const { webhook_url } = req.body;

  if (!webhook_url) {
    return res.status(400).json({ message: "webhook_url is required" });
  }

  if (!merchant.webhook_secret) {
    merchant.webhook_secret = crypto.randomBytes(24).toString("hex");
  }

  merchant.webhook_url = webhook_url;
  await merchant.save();

  res.json({ success: true });
};


exports.regenerateWebhookSecret = async (req, res) => {
  const merchant = req.merchant;

  merchant.webhook_secret = crypto.randomBytes(24).toString("hex");
  await merchant.save();

  res.json({
    webhook_secret: merchant.webhook_secret,
  });
};



exports.sendTestWebhook = async (req, res) => {
  const merchant = req.merchant;

  if (!merchant.webhook_url) {
    return res.status(400).json({ message: "Webhook URL not configured" });
  }

  const log = await WebhookLog.create({
    merchant_id: merchant.id,
    event: "test.webhook",
    status: "pending",
    attempts: 0,
  });

  await enqueueDeliverWebhookJob({
    webhook_log_id: log.id,
    merchant_id: merchant.id,
    event: "test.webhook",
    payload: { test: true },
  });

  res.json({ success: true });
};



exports.retryWebhook = async (req, res) => {
  try {
    const merchantId = req.merchant.id;
    const { webhookId } = req.params;

    const webhook = await WebhookLog.findOne({
      where: {
        id: webhookId,
        merchant_id: merchantId
      }
    });

    if (!webhook) {
      return res.status(404).json({
        error: {
          code: "NOT_FOUND",
          description: "Webhook log not found"
        }
      });
    }

    // Reset retry state
    webhook.attempts = 0;
    webhook.status = "pending";
    webhook.last_attempt_at = null;
    webhook.next_retry_at = new Date();

    await webhook.save();

    // Enqueue webhook delivery job
    await enqueueDeliverWebhookJob({
      webhook_log_id: webhook.id,
      merchant_id: merchantId,
      event: webhook.event,
      payload: webhook.payload
    });

    return res.status(200).json({
      id: webhook.id,
      status: webhook.status,
      message: "Webhook retry scheduled"
    });

  } catch (err) {
    console.error("Retry Webhook Error:", err);
    return res.status(500).json({
      error: {
        code: "INTERNAL_SERVER_ERROR",
        description: "Something went wrong"
      }
    });
  }
};
