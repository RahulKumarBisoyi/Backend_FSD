const EXPENSE_CATEGORIES = [
  "Food & Dining",
  "Groceries",
  "Rent & Utilities",
  "Transportation",
  "Shopping",
  "Entertainment",
  "Healthcare",
  "Education",
  "Travel",
  "Bills & Subscriptions",
  "Other",
];

const INCOME_CATEGORIES = [
  "Salary",
  "Freelance",
  "Business",
  "Investments",
  "Gift",
  "Refund",
  "Other",
];

const ALL_CATEGORIES = Array.from(
  new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])
);

const TRANSACTION_TYPES = ["income", "expense"];

const PAYMENT_METHODS = ["Cash", "Card", "UPI", "Bank Transfer", "Other"];

const CURRENCIES = ["INR", "USD", "EUR", "GBP"];

module.exports = {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  ALL_CATEGORIES,
  TRANSACTION_TYPES,
  PAYMENT_METHODS,
  CURRENCIES,
};
