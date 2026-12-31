const app = require("../server/src/app");
const env = require("../server/src/config/env");
const connectDB = require("../server/src/config/db");

let dbReadyPromise = null;

function ensureDatabaseConnection() {
  if (!dbReadyPromise) {
    dbReadyPromise = connectDB(env.mongoUri).catch((error) => {
      dbReadyPromise = null;
      throw error;
    });
  }
  return dbReadyPromise;
}

module.exports = async function handler(req, res) {
  await ensureDatabaseConnection();
  return app(req, res);
};
