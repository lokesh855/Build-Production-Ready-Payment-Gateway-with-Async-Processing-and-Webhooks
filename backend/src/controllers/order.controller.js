const { Order } = require("../models");
const { generateOrderId } = require("../utils/orderId.js");

exports.createOrder = async (req, res) => {
  try {
    const { amount, currency = "INR", receipt, notes } = req.body;

    // -------- Validation --------
    if (!Number.isInteger(amount) || amount < 100) {
      return res.status(400).json({
        error: {
          code: "BAD_REQUEST_ERROR",
          description: "amount must be at least 100"
        }
      });
    }

    // -------- Generate Unique Order ID --------
    let orderId;
    let exists = true;

    while (exists) {
      orderId = generateOrderId();
      const count = await Order.count({ where: { id: orderId } });
      exists = count > 0;
    }

    // -------- Create Order --------
    const order = await Order.create({
      id: orderId,
      merchant_id: req.merchant.id,
      amount,
      currency,
      receipt,
      notes,
      status: "created"
    });

    return res.status(201).json({
      id: order.id,
      merchant_id: order.merchant_id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
      notes: order.notes,
      status: order.status,
      created_at: order.created_at,
      updated_at: order.updated_at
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

//-------------------------------------------------------------------

exports.getOrderById = async (req, res) => {
  try {
    const { order_id } = req.params;
    const merchantId = req.merchant.id;
    const order = await Order.findOne({
      where: {
        id: order_id,
        merchant_id: merchantId
      }
    });


    if (!order) {
      return res.status(404).json({
        error: {
          code: "NOT_FOUND_ERROR",
          description: "Order not found"
        }
      });
    }

    return res.status(200).json({
      id: order.id,
      merchant_id: order.merchant_id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
      notes: order.notes,
      status: order.status,
      created_at: order.created_at,
      updated_at: order.updated_at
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


//---------------------------------------------------


exports.getOrderByIdP = async (req, res) => {
  try {
    const { order_id } = req.params;
    const order = await Order.findOne({
      where: {
        id: order_id
      }
    });


    if (!order) {
      return res.status(404).json({
        error: {
          code: "NOT_FOUND_ERROR",
          description: "Order not found"
        }
      });
    }

    return res.status(200).json({
      id: order.id,
      merchant_id: order.merchant_id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
      notes: order.notes,
      status: order.status,
      created_at: order.created_at,
      updated_at: order.updated_at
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