const { setWorkerRunning } = require("./workerStatus");

setWorkerRunning(true);

require("../workers/payment.worker");
require("../workers/refund.worker");
require("../workers/webhook.worker");

console.log("All workers started successfully");
