const Budget = require("../models/Budget");
const Expense = require("../models/Expense");
const {
  isValidObjectId,
  parsePositiveInt,
  validateBudgetPayload,
} = require("../utils/validators");

function getMonthDateRange(month, year) {
  const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
  const end = new Date(Date.UTC(year, month, 1, 0, 0, 0, 0));
  return { start, end };
}

function getBudgetStatus(spent, limit) {
  const percentage = limit > 0 ? Math.round((spent / limit) * 1000) / 10 : 0;
  let status = "ok";
  if (spent > limit) {
    status = "exceeded";
  } else if (percentage >= 80) {
    status = "warning";
  }
  return { percentage, status };
}

async function getBudgets(req, res, next) {
  try {
    const now = new Date();
    const month = parsePositiveInt(req.query.month, now.getUTCMonth() + 1, {
      min: 1,
      max: 12,
    });
    const year = parsePositiveInt(req.query.year, now.getUTCFullYear(), {
      min: 2000,
      max: 2100,
    });

    const { start, end } = getMonthDateRange(month, year);

    const [budgets, spendingAgg] = await Promise.all([
      Budget.find({ user: req.user._id, month, year })
        .sort({ category: 1 })
        .lean(),
      Expense.aggregate([
        {
          $match: {
            user: req.user._id,
            type: "expense",
            date: { $gte: start, $lt: end },
          },
        },
        {
          $group: {
            _id: "$category",
            spent: { $sum: "$amount" },
            transactionCount: { $sum: 1 },
          },
        },
      ]),
    ]);

    const spendByCategory = new Map();
    for (const item of spendingAgg) {
      spendByCategory.set(item._id, {
        spent: Math.round(item.spent * 100) / 100,
        transactionCount: item.transactionCount,
      });
    }

    let totalLimit = 0;
    let totalSpentInBudgets = 0;

    const enrichedBudgets = budgets.map((budget) => {
      const spendInfo = spendByCategory.get(budget.category) || {
        spent: 0,
        transactionCount: 0,
      };
      const spent = spendInfo.spent;
      const remaining = Math.round((budget.limit - spent) * 100) / 100;
      const { percentage, status } = getBudgetStatus(spent, budget.limit);

      totalLimit += budget.limit;
      totalSpentInBudgets += spent;

      return {
        ...budget,
        spent,
        remaining,
        percentage,
        status,
        transactionCount: spendInfo.transactionCount,
      };
    });

    const overall = getBudgetStatus(totalSpentInBudgets, totalLimit);

    return res.status(200).json({
      budgets: enrichedBudgets,
      summary: {
        month,
        year,
        totalLimit: Math.round(totalLimit * 100) / 100,
        totalSpent: Math.round(totalSpentInBudgets * 100) / 100,
        totalRemaining:
          Math.round((totalLimit - totalSpentInBudgets) * 100) / 100,
        overallPercentage: overall.percentage,
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function upsertBudget(req, res, next) {
  try {
    const now = new Date();
    const payload = {
      ...req.body,
      month: req.body.month ?? now.getUTCMonth() + 1,
      year: req.body.year ?? now.getUTCFullYear(),
    };

    const { valid, errors, data } = validateBudgetPayload(payload);
    if (!valid) {
      return res.status(400).json({ message: errors.join(", ") });
    }

    const budget = await Budget.findOneAndUpdate(
      {
        user: req.user._id,
        category: data.category,
        month: data.month,
        year: data.year,
      },
      { $set: { limit: data.limit } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    return res.status(200).json({ budget });
  } catch (error) {
    return next(error);
  }
}

async function updateBudget(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid budget ID" });
    }

    const { valid, errors, data } = validateBudgetPayload(req.body, {
      partial: true,
    });
    if (!valid) {
      return res.status(400).json({ message: errors.join(", ") });
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ message: "No valid update fields provided" });
    }

    const budget = await Budget.findOneAndUpdate(
      { _id: id, user: req.user._id },
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!budget) {
      return res.status(404).json({ message: "Budget not found" });
    }

    return res.status(200).json({ budget });
  } catch (error) {
    return next(error);
  }
}

async function deleteBudget(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid budget ID" });
    }

    const deleted = await Budget.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Budget not found" });
    }

    return res.status(200).json({
      message: "Budget deleted successfully",
      id: deleted._id,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getBudgets,
  upsertBudget,
  updateBudget,
  deleteBudget,
  getMonthDateRange,
  getBudgetStatus,
};
