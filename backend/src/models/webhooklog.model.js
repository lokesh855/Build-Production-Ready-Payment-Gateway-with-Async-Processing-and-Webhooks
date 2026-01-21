const { sequelize , DataTypes} = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  const WebhookLog = sequelize.define(
    "WebhookLog",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      merchant_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      event: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },

      payload: {
        type: DataTypes.JSONB,
        allowNull: false,
      },

      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "pending",
      },

      attempts: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },

      last_attempt_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      next_retry_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      response_code: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },

      response_body: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: "webhook_logs",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: false,
      indexes: [
        { fields: ["merchant_id"] },
        { fields: ["status"] },
        {
          fields: ["next_retry_at"],
          where: { status: "pending" },
        },
      ],
    }
  );

  WebhookLog.associate = (models) => {
    WebhookLog.belongsTo(models.Merchant, {
      foreignKey: "merchant_id",
    });
  };

  return WebhookLog;
};
