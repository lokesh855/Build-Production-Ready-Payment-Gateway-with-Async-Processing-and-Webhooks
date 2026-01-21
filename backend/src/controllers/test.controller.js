const { Merchant } = require("../models");

exports.getTestMerchant = async (req, res) => {
  try {
    const merchant = await Merchant.findOne({
      where: {
        email: "test@example.com"
      }
    });

    if (!merchant) {
      return res.status(404).json({
        error: {
          code: "NOT_FOUND_ERROR",
          description: "Test merchant not found"
        }
      });
    }

    return res.status(200).json({
      id: merchant.id,
      email: merchant.email,
      api_key: merchant.api_key,
      seeded: true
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
