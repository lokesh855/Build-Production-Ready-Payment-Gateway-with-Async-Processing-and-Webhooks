const { Queue } = require("bullmq");
const connection = require("../config/redis");

exports.paymentQueue = new Queue("payment-queue", {
  connection,
});
