const mongoose = require("mongoose");
const env = require("../config/env");
const connectDB = require("../config/db");
const User = require("../models/User");
const Expense = require("../models/Expense");
const Budget = require("../models/Budget");
const { buildDemoSeedData } = require("./seedData");

const DEMO_USER = {
  name: "Demo User",
  email: "demo@expensetracker.dev",
  password: "Demo@1234",
  currency: "INR",
};

async function runSeed() {
  await connectDB(env.mongoUri);

  let user = await User.findOne({ email: DEMO_USER.email });
  if (!user) {
    user = await User.create(DEMO_USER);
    console.log(`Created demo user: ${user.email}`);
  } else {
    console.log(`Using existing demo user: ${user.email}`);
  }

  const { transactions, budgets, categories } = buildDemoSeedData(user._id);

  await Promise.all([
    Expense.deleteMany({ user: user._id }),
    Budget.deleteMany({ user: user._id }),
  ]);

  await Promise.all([
    Expense.insertMany(transactions),
    Budget.insertMany(budgets),
  ]);

  console.log(
    `Seeded ${transactions.length} transactions, ${budgets.length} budgets, and ${
      categories.expense.length + categories.income.length
    } default categories.`
  );
}

if (require.main === module) {
  runSeed()
    .then(() => mongoose.connection.close())
    .then(() => process.exit(0))
    .catch(async (error) => {
      console.error("Seed failed:", error.message);
      await mongoose.connection.close().catch(() => {});
      process.exit(1);
    });
}

module.exports = { runSeed, DEMO_USER };
