require("dotenv").config();
const app = require("./app");
const runSeed = require("./src/utils/runSeed");
const db = require("./src/models");
const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await db.sequelize.authenticate();
    console.log("Database connected");

    await db.sequelize.sync({ alter: true });
    console.log('Tables synced');

    await runSeed(db.sequelize);

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Unable to start server:", error);
    process.exit(1);
  }
};

startServer();
