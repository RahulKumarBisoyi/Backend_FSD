const express = require("express");
const cors = require("cors");
const env = require("./config/env");

const app = express();

app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "expense-budget-tracker-api",
    timestamp: new Date().toISOString(),
  });
});

module.exports = app;
