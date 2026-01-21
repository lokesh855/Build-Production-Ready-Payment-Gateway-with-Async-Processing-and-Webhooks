const { paymentQueue } = require("../queues/paymentQueue.js");
const { refundQueue } = require("../queues/refundQueue.js");
const { webhookQueue } = require("../queues/webhookQueue.js");
const { isWorkerRunning } = require("../jobs/workerStatus.js");

exports.getJobQueueStatus = async (req, res, next) => {
  try {
    const stats = {
      pending: 0,
      processing: 0,
      completed: 0,
      failed: 0,
      worker_status: isWorkerRunning
        ? "running"
        : "stopped",
      timestamp: new Date().toISOString(),
    };

    try {
      const payCounts = await paymentQueue.getJobCounts(
        "wait",
        "active",
        "completed",
        "failed"
      );
      const whCounts = await webhookQueue.getJobCounts(
        "wait",
        "active",
        "completed",
        "failed"
      );
      const rfCounts = await refundQueue.getJobCounts(
        "wait",
        "active",
        "completed",
        "failed"
      );

      stats.pending =
        (payCounts.wait || 0) +
        (whCounts.wait || 0) +
        (rfCounts.wait || 0);

      stats.processing =
        (payCounts.active || 0) +
        (whCounts.active || 0) +
        (rfCounts.active || 0);

      stats.completed =
        (payCounts.completed || 0) +
        (whCounts.completed || 0) +
        (rfCounts.completed || 0);

      stats.failed =
        (payCounts.failed || 0) +
        (whCounts.failed || 0) +
        (rfCounts.failed || 0);

    } catch (queueErr) {
      console.error("Error getting queue stats:", queueErr.message);
      stats.worker_status = "error";
    }

    return res.status(200).json(stats);
  } catch (err) {
    console.error("Error in jobsStatus:", err);
    return next(err);
  }
};
