const { Queue } = require("bullmq");
const connection = require("../config/redis");

exports.webhookQueue = new Queue("webhook-queue", {
  connection,
});

