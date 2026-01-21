const { Queue } = require("bullmq");
const connection = require("../config/redis");

exports.refundQueue = new Queue("refund-queue", {
  connection,
});
