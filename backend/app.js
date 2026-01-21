
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");


const orderRoutes = require("./src/routes/order.routes.js");
const paymentRoutes = require("./src/routes/payment.routes.js");
const testRoutes = require("./src/routes/test.routes.js");
const healthRoutes = require("./src/routes/health.routes.js");
const webhookRoutes = require("./src/routes/webhook.routes.js");
const app = express();

/* ------------------ Global Middlewares ------------------ */
app.use(
  cors({
    origin: "*" ||  process.env.FRONTEND_URL,
    credentials: true,
  })
);
app.use(express.json());
app.use(morgan("dev"));

/* ------------------ Routes ------------------ */
app.use(orderRoutes);
app.use(paymentRoutes);
app.use(testRoutes);
app.use(healthRoutes);
app.use(webhookRoutes);
/* ------------------ 404 Handler ------------------ */
app.use((req, res) => {
  res.status(404).json({
    error: {
      code: "NOT_FOUND_ERROR",
      description: "Route not found"
    }
  });
});

/* ------------------ Error Handler ------------------ */
app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      description: "Something went wrong"
    }
  });
});

module.exports = app;
