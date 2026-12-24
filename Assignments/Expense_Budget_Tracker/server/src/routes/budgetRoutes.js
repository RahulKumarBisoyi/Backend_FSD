const express = require("express");
const {
  getBudgets,
  upsertBudget,
  updateBudget,
  deleteBudget,
} = require("../controllers/budgetController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.route("/").get(getBudgets).post(upsertBudget);
router.route("/:id").put(updateBudget).patch(updateBudget).delete(deleteBudget);

module.exports = router;
