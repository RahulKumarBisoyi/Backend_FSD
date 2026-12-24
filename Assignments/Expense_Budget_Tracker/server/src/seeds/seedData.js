const {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} = require("../config/constants");

function daysAgoDate(referenceDate, daysAgo) {
  const date = new Date(referenceDate);
  date.setUTCDate(date.getUTCDate() - daysAgo);
  return date;
}

function monthOffsetDate(referenceDate, monthsBack, dayOfMonth) {
  return new Date(
    Date.UTC(
      referenceDate.getUTCFullYear(),
      referenceDate.getUTCMonth() - monthsBack,
      dayOfMonth,
      10,
      0,
      0,
      0
    )
  );
}

function buildDemoSeedData(userId, referenceDate = new Date()) {
  const year = referenceDate.getUTCFullYear();
  const month = referenceDate.getUTCMonth() + 1;

  const transactions = [
    // Current month income & expenses
    {
      user: userId,
      title: "Monthly Salary",
      amount: 85000,
      type: "income",
      category: "Salary",
      date: monthOffsetDate(referenceDate, 0, 1),
      paymentMethod: "Bank Transfer",
      notes: "Monthly payroll deposit",
    },
    {
      user: userId,
      title: "UI Consulting Retainer",
      amount: 18500,
      type: "income",
      category: "Freelance",
      date: monthOffsetDate(referenceDate, 0, 5),
      paymentMethod: "Bank Transfer",
      notes: "Design system audit",
    },
    {
      user: userId,
      title: "Apartment Rent",
      amount: 22000,
      type: "expense",
      category: "Rent & Utilities",
      date: monthOffsetDate(referenceDate, 0, 2),
      paymentMethod: "Bank Transfer",
      notes: "Monthly apartment lease",
    },
    {
      user: userId,
      title: "Fresh Market Groceries",
      amount: 4250,
      type: "expense",
      category: "Groceries",
      date: daysAgoDate(referenceDate, 2),
      paymentMethod: "UPI",
      notes: "Weekly produce and pantry essentials",
    },
    {
      user: userId,
      title: "Team Lunch at Bistro",
      amount: 1450,
      type: "expense",
      category: "Food & Dining",
      date: daysAgoDate(referenceDate, 1),
      paymentMethod: "Card",
      notes: "Lunch meeting",
    },
    {
      user: userId,
      title: "Metro & Cab Commute",
      amount: 1180,
      type: "expense",
      category: "Transportation",
      date: daysAgoDate(referenceDate, 3),
      paymentMethod: "UPI",
      notes: "Weekly transit pass",
    },
    {
      user: userId,
      title: "Cloud & Streaming Bundle",
      amount: 999,
      type: "expense",
      category: "Bills & Subscriptions",
      date: daysAgoDate(referenceDate, 4),
      paymentMethod: "Card",
      notes: "Monthly subscriptions",
    },
    {
      user: userId,
      title: "Pharmacy & Checkup",
      amount: 1650,
      type: "expense",
      category: "Healthcare",
      date: daysAgoDate(referenceDate, 6),
      paymentMethod: "UPI",
      notes: "Routine health supplies",
    },
    {
      user: userId,
      title: "Running Shoes",
      amount: 4800,
      type: "expense",
      category: "Shopping",
      date: daysAgoDate(referenceDate, 7),
      paymentMethod: "Card",
      notes: "Fitness gear",
    },
    {
      user: userId,
      title: "Weekend Movie Night",
      amount: 920,
      type: "expense",
      category: "Entertainment",
      date: daysAgoDate(referenceDate, 5),
      paymentMethod: "UPI",
      notes: "Tickets and snacks",
    },
    // Previous months for analytics trend
    {
      user: userId,
      title: "Monthly Salary",
      amount: 85000,
      type: "income",
      category: "Salary",
      date: monthOffsetDate(referenceDate, 1, 1),
      paymentMethod: "Bank Transfer",
      notes: "Previous month payroll",
    },
    {
      user: userId,
      title: "Apartment Rent",
      amount: 22000,
      type: "expense",
      category: "Rent & Utilities",
      date: monthOffsetDate(referenceDate, 1, 2),
      paymentMethod: "Bank Transfer",
      notes: "Monthly lease",
    },
    {
      user: userId,
      title: "Groceries & Household",
      amount: 5400,
      type: "expense",
      category: "Groceries",
      date: monthOffsetDate(referenceDate, 1, 10),
      paymentMethod: "UPI",
      notes: "Supermarket haul",
    },
    {
      user: userId,
      title: "Online Course Workshop",
      amount: 3200,
      type: "expense",
      category: "Education",
      date: monthOffsetDate(referenceDate, 1, 15),
      paymentMethod: "Card",
      notes: "Full-stack workshop",
    },
    {
      user: userId,
      title: "Monthly Salary",
      amount: 82000,
      type: "income",
      category: "Salary",
      date: monthOffsetDate(referenceDate, 2, 1),
      paymentMethod: "Bank Transfer",
      notes: "Payroll deposit",
    },
    {
      user: userId,
      title: "Apartment Rent",
      amount: 22000,
      type: "expense",
      category: "Rent & Utilities",
      date: monthOffsetDate(referenceDate, 2, 2),
      paymentMethod: "Bank Transfer",
      notes: "Monthly lease",
    },
    {
      user: userId,
      title: "Weekend Train Trip",
      amount: 6400,
      type: "expense",
      category: "Travel",
      date: monthOffsetDate(referenceDate, 2, 18),
      paymentMethod: "Card",
      notes: "Short getaway",
    },
    {
      user: userId,
      title: "Monthly Salary",
      amount: 82000,
      type: "income",
      category: "Salary",
      date: monthOffsetDate(referenceDate, 3, 1),
      paymentMethod: "Bank Transfer",
      notes: "Payroll deposit",
    },
    {
      user: userId,
      title: "Apartment Rent",
      amount: 22000,
      type: "expense",
      category: "Rent & Utilities",
      date: monthOffsetDate(referenceDate, 3, 2),
      paymentMethod: "Bank Transfer",
      notes: "Monthly lease",
    },
    {
      user: userId,
      title: "Dining & Coffee",
      amount: 3100,
      type: "expense",
      category: "Food & Dining",
      date: monthOffsetDate(referenceDate, 3, 14),
      paymentMethod: "UPI",
      notes: "Cafes and restaurants",
    },
  ];

  const budgets = [
    { user: userId, category: "Food & Dining", month, year, limit: 6000 },
    { user: userId, category: "Groceries", month, year, limit: 7500 },
    { user: userId, category: "Rent & Utilities", month, year, limit: 25000 },
    { user: userId, category: "Transportation", month, year, limit: 3500 },
    { user: userId, category: "Shopping", month, year, limit: 4000 },
    { user: userId, category: "Entertainment", month, year, limit: 3000 },
  ];

  return {
    categories: {
      expense: EXPENSE_CATEGORIES,
      income: INCOME_CATEGORIES,
    },
    transactions,
    budgets,
  };
}

module.exports = { buildDemoSeedData };
