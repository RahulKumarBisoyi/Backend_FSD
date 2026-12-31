const { TRANSACTION_TYPES, PAYMENT_METHODS } = require("../config/constants");
const { parseDateValue } = require("./validators");

const ALLOWED_SORT_FIELDS = new Set(["date", "amount", "title", "category", "createdAt"]);

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildExpenseFilterQuery(userId, query = {}) {
  const filter = { user: userId };

  if (query.type && TRANSACTION_TYPES.includes(query.type)) {
    filter.type = query.type;
  }

  if (query.category) {
    const categories = String(query.category)
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
    if (categories.length === 1) {
      filter.category = categories[0];
    } else if (categories.length > 1) {
      filter.category = { $in: categories };
    }
  }

  if (query.paymentMethod && PAYMENT_METHODS.includes(query.paymentMethod)) {
    filter.paymentMethod = query.paymentMethod;
  }

  if (query.search && String(query.search).trim()) {
    const safePattern = escapeRegex(String(query.search).trim());
    const regex = new RegExp(safePattern, "i");
    filter.$or = [{ title: regex }, { category: regex }, { notes: regex }];
  }

  const startDate = parseDateValue(query.startDate);
  const endDate = parseDateValue(query.endDate);
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) {
      filter.date.$gte = startDate;
    }
    if (endDate) {
      const end = new Date(endDate);
      if (/^\d{4}-\d{2}-\d{2}$/.test(String(query.endDate).trim())) {
        end.setUTCHours(23, 59, 59, 999);
      }
      filter.date.$lte = end;
    }
  }

  const minAmount = query.minAmount !== undefined ? Number(query.minAmount) : NaN;
  const maxAmount = query.maxAmount !== undefined ? Number(query.maxAmount) : NaN;
  if (Number.isFinite(minAmount) || Number.isFinite(maxAmount)) {
    filter.amount = {};
    if (Number.isFinite(minAmount) && minAmount >= 0) {
      filter.amount.$gte = minAmount;
    }
    if (Number.isFinite(maxAmount) && maxAmount >= 0) {
      filter.amount.$lte = maxAmount;
    }
    if (Object.keys(filter.amount).length === 0) {
      delete filter.amount;
    }
  }

  return filter;
}

function buildExpenseSort(query = {}) {
  const sortBy = ALLOWED_SORT_FIELDS.has(query.sortBy) ? query.sortBy : "date";
  const sortOrder = query.sortOrder === "asc" ? 1 : -1;
  return { [sortBy]: sortOrder, createdAt: -1 };
}

module.exports = {
  buildExpenseFilterQuery,
  buildExpenseSort,
};
