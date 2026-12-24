const mongoose = require("mongoose");
const {
  TRANSACTION_TYPES,
  PAYMENT_METHODS,
} = require("../config/constants");

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function parsePositiveInt(value, fallback, { min = 1, max = Number.MAX_SAFE_INTEGER } = {}) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < min) {
    return fallback;
  }
  return Math.min(parsed, max);
}

function parseDateValue(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function validateExpensePayload(body = {}, { partial = false } = {}) {
  const errors = [];
  const data = {};

  if (!partial || body.title !== undefined) {
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title) {
      errors.push("Title is required");
    } else if (title.length > 100) {
      errors.push("Title cannot exceed 100 characters");
    } else {
      data.title = title;
    }
  }

  if (!partial || body.amount !== undefined) {
    const amount = Number(body.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      errors.push("Amount must be a positive number");
    } else {
      data.amount = Math.round(amount * 100) / 100;
    }
  }

  if (!partial || body.type !== undefined) {
    const type = body.type === undefined ? "expense" : String(body.type).trim();
    if (!TRANSACTION_TYPES.includes(type)) {
      errors.push(`Type must be one of: ${TRANSACTION_TYPES.join(", ")}`);
    } else {
      data.type = type;
    }
  }

  if (!partial || body.category !== undefined) {
    const category =
      body.category === undefined && !partial
        ? "Other"
        : typeof body.category === "string"
        ? body.category.trim()
        : "";
    if (!category) {
      errors.push("Category is required");
    } else if (category.length > 50) {
      errors.push("Category cannot exceed 50 characters");
    } else {
      data.category = category;
    }
  }

  if (body.date !== undefined) {
    const parsedDate = parseDateValue(body.date);
    if (!parsedDate) {
      errors.push("Please provide a valid date");
    } else {
      data.date = parsedDate;
    }
  } else if (!partial) {
    data.date = new Date();
  }

  if (body.paymentMethod !== undefined) {
    if (!PAYMENT_METHODS.includes(body.paymentMethod)) {
      errors.push(`Payment method must be one of: ${PAYMENT_METHODS.join(", ")}`);
    } else {
      data.paymentMethod = body.paymentMethod;
    }
  }

  if (body.notes !== undefined) {
    if (typeof body.notes !== "string") {
      errors.push("Notes must be a string");
    } else if (body.notes.trim().length > 500) {
      errors.push("Notes cannot exceed 500 characters");
    } else {
      data.notes = body.notes.trim();
    }
  }

  return { valid: errors.length === 0, errors, data };
}

function validateBudgetPayload(body = {}, { partial = false } = {}) {
  const errors = [];
  const data = {};

  if (!partial || body.category !== undefined) {
    const category = typeof body.category === "string" ? body.category.trim() : "";
    if (!category) {
      errors.push("Category is required");
    } else if (category.length > 50) {
      errors.push("Category cannot exceed 50 characters");
    } else {
      data.category = category;
    }
  }

  if (!partial || body.month !== undefined) {
    const month = Number(body.month);
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      errors.push("Month must be an integer between 1 and 12");
    } else {
      data.month = month;
    }
  }

  if (!partial || body.year !== undefined) {
    const year = Number(body.year);
    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
      errors.push("Year must be an integer between 2000 and 2100");
    } else {
      data.year = year;
    }
  }

  if (!partial || body.limit !== undefined) {
    const limit = Number(body.limit);
    if (!Number.isFinite(limit) || limit < 1) {
      errors.push("Budget limit must be at least 1");
    } else {
      data.limit = Math.round(limit * 100) / 100;
    }
  }

  return { valid: errors.length === 0, errors, data };
}

module.exports = {
  isValidObjectId,
  parsePositiveInt,
  parseDateValue,
  validateExpensePayload,
  validateBudgetPayload,
};
