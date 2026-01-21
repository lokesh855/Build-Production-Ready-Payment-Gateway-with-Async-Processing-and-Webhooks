const express = require("express");
const {
  createOrder,
  getOrderById,
  getOrderByIdP
} = require("../controllers/order.controller.js");
const { authenticateMerchant } = require("../middlewares/auth.middleware.js");

const router = express.Router();

router.post("/api/v1/orders", authenticateMerchant, createOrder);
router.get("/api/v1/orders/:order_id", authenticateMerchant, getOrderById);
router.get("/api/v1/orders/:order_id/public", getOrderByIdP);

module.exports = router;
