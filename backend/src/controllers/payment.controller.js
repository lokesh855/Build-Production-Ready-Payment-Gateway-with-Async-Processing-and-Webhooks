const { Payment, Order, Refund } = require("../models");
const { generatePaymentId } = require("../utils/paymentId.js");
const { isValidVPA } = require("../utils/vpaValidator.js");
const { isValidCardNumber } = require("../utils/luhn.js");
const { detectCardNetwork } = require("../utils/cardNetwork.js");
const { isValidExpiry } = require("../utils/expiryValidator.js");
const { paymentQueue } = require("../queues/paymentQueue.js");
const { IdempotencyKey } = require("../models");
const { Op } = require("sequelize");


const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

exports.createPayment = async (req, res) => {
  try {
    const merchant = req.merchant; // from auth middleware
    const idempotencyKey = req.headers["idempotency-key"];

    // 🔁 STEP 1: Idempotency check
    if (idempotencyKey) {
      const existing = await IdempotencyKey.findOne({
        where: {
          key: idempotencyKey,
          merchant_id: merchant.id,
          expires_at: { [Op.gt]: new Date() },
        },
      });

      if (existing) {
        return res.status(200).json(existing.response);
      }

      // Delete expired key if exists
      await IdempotencyKey.destroy({
        where: {
          key: idempotencyKey,
          merchant_id: merchant.id,
          expires_at: { [Op.lte]: new Date() },
        },
      });
    }
    const { order_id, method, vpa, card } = req.body;

    // -------- Order validation --------
    const order = await Order.findOne({
      where: { id: order_id, merchant_id: req.merchant.id }
    });

    if (!order) {
      return res.status(404).json({
        error: {
          code: "NOT_FOUND_ERROR",
          description: "Order not found"
        }
      });
    }

    // -------- Method validation --------
    if (!["upi", "card"].includes(method)) {
      return res.status(400).json({
        error: {
          code: "BAD_REQUEST_ERROR",
          description: "Invalid payment method"
        }
      });
    }

    let paymentData = {
      order_id: order.id,
      merchant_id: req.merchant.id,
      amount: order.amount,
      currency: order.currency,
      method,
      status: "processing"
    };

    // -------- UPI --------
    if (method === "upi") {
      if (!vpa || !isValidVPA(vpa)) {
        return res.status(400).json({
          error: {
            code: "INVALID_VPA",
            description: "VPA format invalid"
          }
        });
      }
      paymentData.vpa = vpa;
    }

    // -------- CARD --------
    if (method === "card") {
      if (
        !card ||
        !card.number ||
        !card.expiry_month ||
        !card.expiry_year ||
        !card.cvv ||
        !card.holder_name
      ) {
        return res.status(400).json({
          error: {
            code: "INVALID_CARD",
            description: "Card validation failed"
          }
        });
      }

      if (!isValidCardNumber(card.number)) {
        return res.status(400).json({
          error: {
            code: "INVALID_CARD",
            description: "Card validation failed"
          }
        });
      }

      if (!isValidExpiry(card.expiry_month, card.expiry_year)) {
        return res.status(400).json({
          error: {
            code: "EXPIRED_CARD",
            description: "Card expiry date invalid"
          }
        });
      }

      paymentData.card_network = detectCardNetwork(card.number);
      paymentData.card_last4 = card.number.slice(-4);
    }

    // -------- Generate payment ID --------
    let paymentId;
    let exists = true;

    while (exists) {
      paymentId = generatePaymentId();
      exists = (await Payment.count({ where: { id: paymentId } })) > 0;
    }

    const payment = await Payment.create({
      id: paymentId,
      ...paymentData
    });

    // -------- Processing delay --------
    let delay = Math.floor(Math.random() * 5000) + 5000;
    let success = Math.random() < (method === "upi" ? 0.9 : 0.95);

    if (process.env.TEST_MODE === "true") {
      delay = parseInt(process.env.TEST_PROCESSING_DELAY || "1000");
      success =
        process.env.TEST_PAYMENT_SUCCESS !== "false";
    }

    await sleep(delay);

    // -------- Final status --------
    if (success) {
      payment.status = "success";
    } else {
      payment.status = "failed";
      payment.error_code = "PAYMENT_FAILED";
      payment.error_description = "Payment processing failed";
    }

    await payment.save();

    await paymentQueue.add("process-payment", {
      paymentId: payment.id,
    });

    if (idempotencyKey) {
    await IdempotencyKey.create({
      key: idempotencyKey,
      merchant_id: merchant.id,
      response: responseBody,
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
  }

    return res.status(201).json({
      id: payment.id,
      order_id: payment.order_id,
      amount: payment.amount,
      currency: payment.currency,
      method: payment.method,
      status: payment.status,
      vpa: payment.vpa || undefined,
      card_network: payment.card_network || undefined,
      card_last4: payment.card_last4 || undefined,
      created_at: payment.created_at
    });
  } catch (error) {
    return res.status(500).json({
      error: {
        code: "INTERNAL_SERVER_ERROR",
        description: "Something went wrong"
      }
    });
  }
};

//----------------------------------------------------------------------


exports.getPaymentById = async (req, res) => {
  try {
    const { payment_id } = req.params;
    const merchantId = req.merchant.id;

    const payment = await Payment.findOne({
      where: {
        id: payment_id,
        merchant_id: merchantId
      }
    });

    if (!payment) {
      return res.status(404).json({
        error: {
          code: "NOT_FOUND_ERROR",
          description: "Payment not found"
        }
      });
    }

    return res.status(200).json({
      id: payment.id,
      order_id: payment.order_id,
      amount: payment.amount,
      currency: payment.currency,
      method: payment.method,
      vpa: payment.vpa || undefined,
      card_network: payment.card_network || undefined,
      card_last4: payment.card_last4 || undefined,
      status: payment.status,
      created_at: payment.created_at,
      updated_at: payment.updated_at
    });
  } catch (error) {
    return res.status(500).json({
      error: {
        code: "INTERNAL_SERVER_ERROR",
        description: "Something went wrong"
      }
    });
  }
};

//-------------------------------------------------------------------------

exports.getDashboard = async (req, res) => {
  const totalTransactions = await Payment.count();

  const totalAmount = await Payment.sum("amount", {
    where: { status: "success" },
  });

  const successCount = await Payment.count({
    where: { status: "success" },
  });

  const successRate =
    totalTransactions === 0
      ? 0
      : Math.round((successCount / totalTransactions) * 100);

  res.json({
    apiKey: "key_test_abc123",
    apiSecret: "secret_test_xyz789",
    totalTransactions,
    totalAmount: totalAmount || 0,
    successRate,
  });
};

//------------------------------------------------------------

exports.getPayments = async (req, res) => {
  const payments = await Payment.findAll({
    order: [["created_at", "DESC"]],
    attributes: [
      "id",
      "order_id",
      "amount",
      "method",
      "status",
      "created_at",
    ],
  });

  res.json(payments);
};

//----------------------------------------------------------

exports.createPaymentP = async (req, res) => {
  try {
    const { order_id, method, vpa, card } = req.body;

    // -------- Order validation --------
    const order = await Order.findOne({
      where: { id: order_id }
    });

    if (!order) {
      return res.status(404).json({
        error: {
          code: "NOT_FOUND_ERROR",
          description: "Order not found"
        }
      });
    }

    // -------- Method validation --------
    if (!["upi", "card"].includes(method)) {
      return res.status(400).json({
        error: {
          code: "BAD_REQUEST_ERROR",
          description: "Invalid payment method"
        }
      });
    }

    let paymentData = {
      order_id: order.id,
      merchant_id: order.merchant_id,
      amount: order.amount,
      currency: order.currency,
      method,
      status: "processing"
    };

    // -------- UPI --------
    if (method === "upi") {
      if (!vpa || !isValidVPA(vpa)) {
        return res.status(400).json({
          error: {
            code: "INVALID_VPA",
            description: "VPA format invalid"
          }
        });
      }
      paymentData.vpa = vpa;
    }

    // -------- CARD --------
    if (method === "card") {
      if (
        !card ||
        !card.number ||
        !card.expiry_month ||
        !card.expiry_year ||
        !card.cvv ||
        !card.holder_name
      ) {
        return res.status(400).json({
          error: {
            code: "INVALID_CARD",
            description: "Card validation failed"
          }
        });
      }

      if (!isValidCardNumber(card.number)) {
        return res.status(400).json({
          error: {
            code: "INVALID_CARD",
            description: "Card validation failed"
          }
        });
      }

      if (!isValidExpiry(card.expiry_month, card.expiry_year)) {
        return res.status(400).json({
          error: {
            code: "EXPIRED_CARD",
            description: "Card expiry date invalid"
          }
        });
      }

      paymentData.card_network = detectCardNetwork(card.number);
      paymentData.card_last4 = card.number.slice(-4);
    }

    // -------- Generate payment ID --------
    let paymentId;
    let exists = true;

    while (exists) {
      paymentId = generatePaymentId();
      exists = (await Payment.count({ where: { id: paymentId } })) > 0;
    }

    const payment = await Payment.create({
      id: paymentId,
      ...paymentData
    });

    // -------- Processing delay --------
    let delay = Math.floor(Math.random() * 5000) + 5000;
    let success = Math.random() < (method === "upi" ? 0.9 : 0.95);

    if (process.env.TEST_MODE === "true") {
      delay = parseInt(process.env.TEST_PROCESSING_DELAY || "1000");
      success =
        process.env.TEST_PAYMENT_SUCCESS !== "false";
    }

    await sleep(delay);

    // -------- Final status --------
    if (success) {
      payment.status = "success";
    } else {
      payment.status = "failed";
      payment.error_code = "PAYMENT_FAILED";
      payment.error_description = "Payment processing failed";
    }

    await payment.save();

    await paymentQueue.add("process-payment", {
      paymentId: payment.id,
    });

    return res.status(201).json({
      id: payment.id,
      order_id: payment.order_id,
      amount: payment.amount,
      currency: payment.currency,
      method: payment.method,
      status: payment.status,
      vpa: payment.vpa || undefined,
      card_network: payment.card_network || undefined,
      card_last4: payment.card_last4 || undefined,
      created_at: payment.created_at
    });
  } catch (error) {
    return res.status(500).json({
      error: {
        code: "INTERNAL_SERVER_ERROR",
        description: "Something went wrong"
      }
    });
  }
};
//=====================================================================

exports.getPaymentByIdP = async (req, res) => {
  try {
    const { payment_id } = req.params;

    const payment = await Payment.findOne({
      where: {
        id: payment_id
      }
    });

    if (!payment) {
      return res.status(404).json({
        error: {
          code: "NOT_FOUND_ERROR",
          description: "Payment not found"
        }
      });
    }

    return res.status(200).json({
      id: payment.id,
      order_id: payment.order_id,
      amount: payment.amount,
      currency: payment.currency,
      method: payment.method,
      vpa: payment.vpa || undefined,
      card_network: payment.card_network || undefined,
      card_last4: payment.card_last4 || undefined,
      status: payment.status,
      created_at: payment.created_at,
      updated_at: payment.updated_at
    });
  } catch (error) {
    return res.status(500).json({
      error: {
        code: "INTERNAL_SERVER_ERROR",
        description: "Something went wrong"
      }
    });
  }
};

//-------------------------------------------------------------


exports.capturePayment = async (req, res) => {
  try {
    const { paymentId } = req.params;
    const { amount } = req.body;
    const merchantId = req.merchant.id;

    // 1. Fetch payment
    const payment = await Payment.findOne({
      where: {
        id: paymentId,
        merchant_id: merchantId
      }
    });

    if (!payment) {
      return res.status(404).json({
        error: {
          code: "PAYMENT_NOT_FOUND",
          description: "Payment not found"
        }
      });
    }

    // 2. Validate capturable state
    if (payment.status !== "success" || payment.captured === true) {
      return res.status(400).json({
        error: {
          code: "BAD_REQUEST_ERROR",
          description: "Payment not in capturable state"
        }
      });
    }

    // 3. Validate amount
    if (amount !== payment.amount) {
      return res.status(400).json({
        error: {
          code: "INVALID_AMOUNT",
          description: "Capture amount must match payment amount"
        }
      });
    }

    // 4. Capture payment
    payment.captured = true;
    payment.updated_at = new Date();
    await payment.save();

    // 5. Response
    return res.status(200).json({
      id: payment.id,
      order_id: payment.order_id,
      amount: payment.amount,
      currency: payment.currency,
      method: payment.method,
      status: payment.status,
      captured: true,
      created_at: payment.created_at,
      updated_at: payment.updated_at
    });

  } catch (err) {
    console.error("Capture Payment Error:", err);
    return res.status(500).json({
      error: {
        code: "INTERNAL_SERVER_ERROR",
        description: "Something went wrong"
      }
    });
  }
};
