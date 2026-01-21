const { sequelize , DataTypes} = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  const Payment = sequelize.define(
    "Payment",
    {
      id: {
        type: DataTypes.STRING(64),
        primaryKey: true,
      },

      order_id: {
        type: DataTypes.STRING(64),
        allowNull: false,
      },

      merchant_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      amount: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      currency: {
        type: DataTypes.STRING(3),
        defaultValue: "INR",
      },

      method: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },

      status: {
        type: DataTypes.STRING(20),
        defaultValue: "processing",
      },

      vpa: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      card_network: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },

      card_last4: {
        type: DataTypes.STRING(4),
        allowNull: true,
      },

      error_code: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },

      error_description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: "payments",
      timestamps: true,
      underscored: true,
      indexes: [
        {
          fields: ["order_id"], // REQUIRED INDEX
        },
        {
          fields: ["status"], // REQUIRED INDEX
        },
      ],
    }
  );

  return Payment;
};
