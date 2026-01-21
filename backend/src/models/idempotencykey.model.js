const { sequelize , DataTypes} = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  const IdempotencyKey = sequelize.define(
    "IdempotencyKey",
    {
      key: {
        type: DataTypes.STRING(255),
        primaryKey: true,
        allowNull: false,
      },

      merchant_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      response: {
        type: DataTypes.JSONB,
        allowNull: false,
      },

      expires_at: {
        type: DataTypes.DATE,
        allowNull: false,
      },
    },
    {
      tableName: "idempotency_keys",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: false,
      indexes: [
        {
          unique: true,
          fields: ["key", "merchant_id"],
        },
      ],
    }
  );

  IdempotencyKey.associate = (models) => {
    IdempotencyKey.belongsTo(models.Merchant, {
      foreignKey: "merchant_id",
    });
  };

  return IdempotencyKey;
};
