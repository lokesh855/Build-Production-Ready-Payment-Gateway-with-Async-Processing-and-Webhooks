const sequelize = require("../config/db.js");
const worker = require("../jobs/workerStatus.js");
const connection = require("../config/redis");

exports.healthCheck = async (req, res) => {
  let databaseStatus = "disconnected";
  let redisStatus = "disconnected";
  let workerStatus = "stopped";

  try {
    await sequelize.authenticate();
    databaseStatus = "connected";
  } catch (error) {
    databaseStatus = "disconnected";
  }

 
  try {
    await connection.ping();
    redisStatus = "connected";
  } catch (error) {
    redisStatus = "disconnected";
  }

  
  if (worker.isWorkerRunning) {
    workerStatus = "running";
  }

  return res.status(200).json({
    status: "healthy",
    services: {
      database: databaseStatus,
      redis: redisStatus,
      worker: workerStatus
    },
    timestamp: new Date().toISOString()
  });
};
