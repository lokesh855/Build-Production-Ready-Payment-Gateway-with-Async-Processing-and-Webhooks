const { sequelize , DataTypes} = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  const Order = sequelize.define(
    "Order",
    {
      id: {
        type: DataTypes.STRING(64),
        primaryKey: true,
      },

      merchant_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      amount: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 100,
        },
      },

      currency: {
        type: DataTypes.STRING(3),
        defaultValue: "INR",
      },

      receipt: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      notes: {
        type: DataTypes.JSONB,
        allowNull: true,
      },

      status: {
        type: DataTypes.STRING(20),
        defaultValue: "created",
      },
    },
    {
      tableName: "orders",
      timestamps: true,
      underscored: true,
      indexes: [
        {
          fields: ["merchant_id"], // REQUIRED INDEX
        },
      ],
    }
  );

  return Order;
};
