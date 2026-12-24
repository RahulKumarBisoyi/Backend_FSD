const express = require("express");
const {
  createExpense,
  getExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
  getCategories,
  exportExpensesCsv,
} = require("../controllers/expenseController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.get("/categories", getCategories);
router.get("/export", exportExpensesCsv);
router.route("/").get(getExpenses).post(createExpense);
router
  .route("/:id")
  .get(getExpenseById)
  .put(updateExpense)
  .patch(updateExpense)
  .delete(deleteExpense);

module.exports = router;
