
const { Payment } = require("../models");
const { Refund } = require("../models");
const { enqueueProcessRefundJob } = require("../jobs/queue.js");
const crypto = require("crypto");

exports.createRefund = async (req, res) => {
  try {
    const { paymentId } = req.params;
    const { amount, reason } = req.body;
    const merchantId = req.merchant.id;

    // 1. Validate request body
    if (!amount || !Number.isInteger(amount) || amount <= 0) {
      return res.status(400).json({
        error: {
          code: "BAD_REQUEST_ERROR",
          description: "Invalid refund amount"
        }
      });
    }

    // 2. Fetch payment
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

    // 3. Verify refundable state
    if (payment.status !== "success") {
      return res.status(400).json({
        error: {
          code: "BAD_REQUEST_ERROR",
          description: "Only successful payments can be refunded"
        }
      });
    }

    // 4. Calculate total already refunded or pending
    const refunds = await Refund.findAll({
      where: {
        payment_id: paymentId,
        status: ["processed", "pending"]
      }
    });

    const totalRefunded = refunds.reduce(
      (sum, refund) => sum + refund.amount,
      0
    );

    // 5. Validate refund amount
    if (amount > payment.amount - totalRefunded) {
      return res.status(400).json({
        error: {
          code: "BAD_REQUEST_ERROR",
          description: "Refund amount exceeds available amount"
        }
      });
    }

    // 6. Generate unique refund ID
    let refundId;
    let exists = true;

    while (exists) {
      refundId =
        "rfnd_" +
        crypto.randomBytes(8).toString("hex"); // 16 alphanumeric chars
      const check = await Refund.findOne({ where: { id: refundId } });
      exists = !!check;
    }

    // 7. Create refund record
    const refund = await Refund.create({
      id: refundId,
      payment_id: paymentId,
      merchant_id: merchantId,
      amount,
      reason: reason || null,
      status: "pending",
      created_at: new Date()
    });

    // 8. Enqueue refund processing job
    await enqueueProcessRefundJob({
      refundId: refund.id
    });

    // 9. Return response
    return res.status(201).json({
      id: refund.id,
      payment_id: refund.payment_id,
      amount: refund.amount,
      reason: refund.reason,
      status: refund.status,
      created_at: refund.created_at
    });

  } catch (err) {
    console.error("Create Refund Error:", err);
    return res.status(500).json({
      error: {
        code: "INTERNAL_SERVER_ERROR",
        description: "Something went wrong"
      }
    });
  }
};

//--------------------------------------------------------------------------------------------------

exports.getRefund = async (req, res) => {
  try {
    const { refundId } = req.params;
    const merchantId = req.merchant.id;

    // 1. Fetch refund
    const refund = await Refund.findOne({
      where: {
        id: refundId,
        merchant_id: merchantId
      }
    });

    if (!refund) {
      return res.status(404).json({
        error: {
          code: "REFUND_NOT_FOUND",
          description: "Refund not found"
        }
      });
    }

    // 2. Return refund details
    return res.status(200).json({
      id: refund.id,
      payment_id: refund.payment_id,
      amount: refund.amount,
      reason: refund.reason,
      status: refund.status,
      created_at: refund.created_at,
      processed_at: refund.processed_at
    });

  } catch (err) {
    console.error("Get Refund Error:", err);
    return res.status(500).json({
      error: {
        code: "INTERNAL_SERVER_ERROR",
        description: "Something went wrong"
      }
    });
  }
};
