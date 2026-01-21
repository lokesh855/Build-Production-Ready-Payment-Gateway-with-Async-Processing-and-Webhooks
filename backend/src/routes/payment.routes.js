const express = require("express");
const {
  createPayment,
  getPaymentById,
  getDashboard,
  getPayments,
  createPaymentP,
  getPaymentByIdP,
  capturePayment
} = require("../controllers/payment.controller.js");
const {
  getRefund,
  createRefund
} = require("../controllers/refund.controller.js");
const { authenticateMerchant } = require("../middlewares/auth.middleware.js");
const router = express.Router();

router.post("/api/v1/payments", authenticateMerchant, createPayment);
router.post("/api/v1/payments/public", createPaymentP);
router.get("/api/v1/payments/:payment_id", authenticateMerchant, getPaymentById);
router.get("/api/v1/payments/:payment_id/public", getPaymentByIdP);
router.get("/api/dashboard", getDashboard);
router.get("/api/payments", getPayments);
router.post(
  "/api/v1/payments/:paymentId/capture",
  authenticateMerchant,
  capturePayment
);
router.post(
  "/api/v1/payments/:paymentId/refunds",
  authenticateMerchant,
  createRefund
);
router.get(
  "/api/v1/refunds/:refundId",
  authenticateMerchant,
  getRefund
);



module.exports = router;
