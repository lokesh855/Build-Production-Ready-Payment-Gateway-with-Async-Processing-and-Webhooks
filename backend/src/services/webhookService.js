const { WebhookLog } = require("../models");
const { webhookQueue } = require("../queues/webhookQueue");

async function enqueueWebhook({ merchantId, event, payload }) {

  const log = await WebhookLog.create({
    merchant_id: merchantId,
    event,
    payload,
    status: "pending",
    attempts: 0,
  });

  await webhookQueue.add("send-webhook", {
    merchantId,
    event,
    payload,
    webhookLogId: log.id,
  });

  return log;
}

module.exports = { enqueueWebhook };
