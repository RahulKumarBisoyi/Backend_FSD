const express = require("express");
const { getAnalyticsSummary } = require("../controllers/analyticsController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.get("/summary", getAnalyticsSummary);

module.exports = router;
