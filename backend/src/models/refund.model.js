const { sequelize , DataTypes} = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  const Refund = sequelize.define(
    "Refund",
    {
      id: {
        type: DataTypes.STRING(64),
        primaryKey: true,
        allowNull: false,
      },

      payment_id: {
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

      reason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "pending",
      },

      processed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: "refunds",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: false,
      indexes: [
        {
          fields: ["payment_id"],
        },
      ],
    }
  );

  Refund.associate = (models) => {
    Refund.belongsTo(models.Payment, {
      foreignKey: "payment_id",
    });

    Refund.belongsTo(models.Merchant, {
      foreignKey: "merchant_id",
    });
  };

  return Refund;
};
