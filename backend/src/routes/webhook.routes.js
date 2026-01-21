const express = require("express");
const {
  getWebhookConfig,
  saveWebhookConfig,
  regenerateWebhookSecret,
  sendTestWebhook,
  listWebhookLogs,
  retryWebhook
} = require("../controllers/webhook.controller.js");
const { authenticateMerchant } = require("../middlewares/auth.middleware.js");
const router = express.Router();


router.get(
  "/api/v1/webhooks",
  authenticateMerchant,
  listWebhookLogs
);

router.post(
  "/api/v1/webhooks/:webhookId/retry",
  authenticateMerchant,
  retryWebhook
);


router.get("/api/v1/webhooks/config",authenticateMerchant, getWebhookConfig);

router.post("/api/v1/webhooks/config",authenticateMerchant, saveWebhookConfig);

router.post("/api/v1/webhooks/regenerate-secret",authenticateMerchant, regenerateWebhookSecret);

router.post("/api/v1/webhooks/test",authenticateMerchant, sendTestWebhook);


module.exports = router;


