const fs = require("fs");
const path = require("path");

module.exports = async function runSeed(sequelize) {
    try {
        const uuidPath = path.join(__dirname, "../../migrations/001_enable_uuid.sql");
        const indexPath = path.join(__dirname, "../../migrations/005_create_indexes.sql");
        const seedPath = path.join(__dirname, "../../migrations/006_seed_test.sql");

        if (!fs.existsSync(indexPath)) {
            console.log("index file not found, skipping...");
            return;
        }

        if (!fs.existsSync(seedPath)) {
            console.log("Seed file not found, skipping...");
            return;
        }

        const [result] = await sequelize.query(
            'SELECT COUNT(*) FROM "merchants";'
        );

        if (parseInt(result[0].count) > 0) {
            console.log("⚠️ Seed already applied. Skipping...");
            return;
        }

        const uuidSQL = fs.readFileSync(uuidPath, "utf8");

        const indexSQL = fs.readFileSync(indexPath, "utf8");

        const seedSQL = fs.readFileSync(seedPath, "utf8");

        await sequelize.query(uuidSQL);
        await sequelize.query(indexSQL);
        await sequelize.query(seedSQL);
        console.log("Seed file executed successfully");
    } catch (error) {
        console.error("Error executing seed file:", error);
    }
};
