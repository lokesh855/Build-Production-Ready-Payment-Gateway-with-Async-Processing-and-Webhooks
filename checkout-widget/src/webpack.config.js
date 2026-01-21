const path = require("path");

module.exports = {
  mode: "production",
  entry: "./src/sdk/PaymentGateway.js",
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "checkout.js",
    library: "PaymentGateway",
    libraryTarget: "window",
  },
  module: {
    rules: [
      {
        test: /\.css$/i,
        use: ["style-loader", "css-loader"],
      },
      {
        test: /\.jsx?$/,
        exclude: /node_modules/,
        use: "babel-loader",
      },
    ],
  },
  resolve: {
    extensions: [".js", ".jsx"],
  },
};
