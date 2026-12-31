const Expense = require("../models/Expense");
const { parsePositiveInt } = require("../utils/validators");
const { getMonthDateRange } = require("./budgetController");

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function buildMonthSlots(endMonth, endYear, count) {
  const slots = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const d = new Date(Date.UTC(endYear, endMonth - 1 - offset, 1));
    const y = d.getUTCFullYear();
    const m = d.getUTCMonth() + 1;
    slots.push({
      year: y,
      month: m,
      label: `${MONTH_NAMES[m - 1]} ${y}`,
      income: 0,
      expense: 0,
      net: 0,
    });
  }
  return slots;
}

async function getAnalyticsSummary(req, res, next) {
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
    const months = parsePositiveInt(req.query.months, 6, { min: 1, max: 12 });

    const { start: monthStart, end: monthEnd } = getMonthDateRange(month, year);
    const slots = buildMonthSlots(month, year, months);
    const trendStart = new Date(
      Date.UTC(slots[0].year, slots[0].month - 1, 1, 0, 0, 0, 0)
    );

    const [periodTotalsAgg, categoryAgg, trendAgg, recentTransactions] =
      await Promise.all([
        Expense.aggregate([
          {
            $match: {
              user: req.user._id,
              date: { $gte: monthStart, $lt: monthEnd },
            },
          },
          {
            $group: {
              _id: "$type",
              total: { $sum: "$amount" },
              count: { $sum: 1 },
            },
          },
        ]),
        Expense.aggregate([
          {
            $match: {
              user: req.user._id,
              type: "expense",
              date: { $gte: monthStart, $lt: monthEnd },
            },
          },
          {
            $group: {
              _id: "$category",
              total: { $sum: "$amount" },
              count: { $sum: 1 },
            },
          },
          { $sort: { total: -1 } },
        ]),
        Expense.aggregate([
          {
            $match: {
              user: req.user._id,
              date: { $gte: trendStart, $lt: monthEnd },
            },
          },
          {
            $group: {
              _id: {
                year: { $year: "$date" },
                month: { $month: "$date" },
                type: "$type",
              },
              total: { $sum: "$amount" },
            },
          },
        ]),
        Expense.find({ user: req.user._id })
          .sort({ date: -1, createdAt: -1 })
          .limit(5)
          .lean(),
      ]);

    let totalIncome = 0;
    let totalExpense = 0;
    let transactionCount = 0;

    for (const row of periodTotalsAgg) {
      transactionCount += row.count;
      if (row._id === "income") totalIncome = row.total;
      if (row._id === "expense") totalExpense = row.total;
    }

    totalIncome = Math.round(totalIncome * 100) / 100;
    totalExpense = Math.round(totalExpense * 100) / 100;
    const balance = Math.round((totalIncome - totalExpense) * 100) / 100;
    const savingsRate =
      totalIncome > 0
        ? Math.round(((totalIncome - totalExpense) / totalIncome) * 1000) / 10
        : 0;

    const categoryBreakdown = categoryAgg.map((item) => ({
      category: item._id,
      total: Math.round(item.total * 100) / 100,
      count: item.count,
      percentage:
        totalExpense > 0
          ? Math.round((item.total / totalExpense) * 1000) / 10
          : 0,
    }));

    const slotMap = new Map(
      slots.map((slot) => [`${slot.year}-${slot.month}`, slot])
    );
    for (const row of trendAgg) {
      const key = `${row._id.year}-${row._id.month}`;
      const slot = slotMap.get(key);
      if (!slot) continue;
      if (row._id.type === "income") {
        slot.income = Math.round(row.total * 100) / 100;
      } else if (row._id.type === "expense") {
        slot.expense = Math.round(row.total * 100) / 100;
      }
      slot.net = Math.round((slot.income - slot.expense) * 100) / 100;
    }

    return res.status(200).json({
      period: { month, year, months },
      overview: {
        totalIncome,
        totalExpense,
        balance,
        transactionCount,
        savingsRate,
      },
      categoryBreakdown,
      monthlyTrend: slots,
      recentTransactions,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAnalyticsSummary,
  buildMonthSlots,
};
