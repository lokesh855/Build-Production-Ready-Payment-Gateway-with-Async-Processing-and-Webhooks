const { refundQueue  } = require("../queues/refundQueue");

exports.enqueueProcessRefundJob = async ({ refundId }) => {
  await refundQueue.add("process-refund", { refundId });
};


const { webhookQueue } = require("../queues/webhookQueue");

exports.enqueueDeliverWebhookJob = async (data) => {
  await webhookQueue.add("deliver-webhook", data);
};
