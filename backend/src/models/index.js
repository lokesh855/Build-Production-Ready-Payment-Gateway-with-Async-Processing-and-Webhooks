const { Sequelize , DataTypes} = require("sequelize");
require("dotenv").config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: "postgres",
    logging: false,
  }
);

const db = {};

// Sequelize core
db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Models
db.Merchant = require("./merchant.model")(sequelize, DataTypes);
db.Order = require("./order.model")(sequelize, DataTypes);
db.Payment = require("./payment.model")(sequelize, DataTypes);
db.Idempotenceykey = require("./idempotencykey.model")(sequelize, DataTypes);
db.WebhookLog = require("./webhooklog.model")(sequelize, DataTypes);
db.Refund = require("./refund.model")(sequelize, DataTypes);

// Associations
db.Merchant.hasMany(db.Order, {
  foreignKey: "merchant_id",
});
db.Order.belongsTo(db.Merchant, {
  foreignKey: "merchant_id",
});

db.Merchant.hasMany(db.Payment, {
  foreignKey: "merchant_id",
});
db.Payment.belongsTo(db.Merchant, {
  foreignKey: "merchant_id",
});

db.Order.hasMany(db.Payment, {
  foreignKey: "order_id",
});
db.Payment.belongsTo(db.Order, {
  foreignKey: "order_id",
});

module.exports = db;
