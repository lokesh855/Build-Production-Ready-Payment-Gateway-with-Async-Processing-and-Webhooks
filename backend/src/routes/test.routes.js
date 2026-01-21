const express = require("express");
const { getTestMerchant } = require("../controllers/test.controller.js");
const { getJobQueueStatus } = require("../controllers/testjobstatus.controller.js");

const router = express.Router();

router.get("/api/v1/test/merchant", getTestMerchant);

router.get("/api/v1/test/jobs/status", getJobQueueStatus);

module.exports = router;