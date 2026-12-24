const Expense = require("../models/Expense");
const {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  ALL_CATEGORIES,
  PAYMENT_METHODS,
} = require("../config/constants");
const {
  isValidObjectId,
  parsePositiveInt,
  validateExpensePayload,
} = require("../utils/validators");
const {
  buildExpenseFilterQuery,
  buildExpenseSort,
} = require("../utils/expenseQuery");
const { formatExpensesCsv } = require("../utils/csvExport");

async function createExpense(req, res, next) {
  try {
    const { valid, errors, data } = validateExpensePayload(req.body);
    if (!valid) {
      return res.status(400).json({ message: errors.join(", ") });
    }

    const expense = await Expense.create({
      ...data,
      user: req.user._id,
    });

    return res.status(201).json({ expense });
  } catch (error) {
    return next(error);
  }
}

async function getExpenses(req, res, next) {
  try {
    const page = parsePositiveInt(req.query.page, 1, { min: 1 });
    const limit = parsePositiveInt(req.query.limit, 10, { min: 1, max: 100 });
    const skip = (page - 1) * limit;

    const filter = buildExpenseFilterQuery(req.user._id, req.query);
    const sort = buildExpenseSort(req.query);

    const [expenses, total, totalsAgg] = await Promise.all([
      Expense.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Expense.countDocuments(filter),
      Expense.aggregate([
        { $match: filter },
        {
          $group: {
            _id: "$type",
            total: { $sum: "$amount" },
          },
        },
      ]),
    ]);

    const summary = { totalIncome: 0, totalExpense: 0, balance: 0 };
    for (const row of totalsAgg) {
      if (row._id === "income") summary.totalIncome = row.total;
      if (row._id === "expense") summary.totalExpense = row.total;
    }
    summary.balance =
      Math.round((summary.totalIncome - summary.totalExpense) * 100) / 100;

    return res.status(200).json({
      expenses,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      summary,
    });
  } catch (error) {
    return next(error);
  }
}

async function getExpenseById(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid transaction ID" });
    }

    const expense = await Expense.findOne({ _id: id, user: req.user._id }).lean();
    if (!expense) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    return res.status(200).json({ expense });
  } catch (error) {
    return next(error);
  }
}

function getCategories(req, res) {
  return res.status(200).json({
    expenseCategories: EXPENSE_CATEGORIES,
    incomeCategories: INCOME_CATEGORIES,
    allCategories: ALL_CATEGORIES,
    paymentMethods: PAYMENT_METHODS,
  });
}

async function updateExpense(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid transaction ID" });
    }

    const { valid, errors, data } = validateExpensePayload(req.body, {
      partial: true,
    });
    if (!valid) {
      return res.status(400).json({ message: errors.join(", ") });
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ message: "No valid update fields provided" });
    }

    const expense = await Expense.findOneAndUpdate(
      { _id: id, user: req.user._id },
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!expense) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    return res.status(200).json({ expense });
  } catch (error) {
    return next(error);
  }
}

async function deleteExpense(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid transaction ID" });
    }

    const deleted = await Expense.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    return res.status(200).json({
      message: "Transaction deleted successfully",
      id: deleted._id,
    });
  } catch (error) {
    return next(error);
  }
}

async function exportExpensesCsv(req, res, next) {
  try {
    const filter = buildExpenseFilterQuery(req.user._id, req.query);
    const sort = buildExpenseSort(req.query);

    const expenses = await Expense.find(filter).sort(sort).limit(5000).lean();
    const csv = formatExpensesCsv(expenses);
    const stamp = new Date().toISOString().slice(0, 10);

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="expenses-${stamp}.csv"`
    );
    return res.status(200).send(csv);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createExpense,
  getExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
  getCategories,
  exportExpensesCsv,
};
