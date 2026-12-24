const { describe, it } = require("node:test");
const assert = require("node:assert/strict");

const {
  validateExpensePayload,
  validateBudgetPayload,
  parsePositiveInt,
} = require("../src/utils/validators");
const {
  buildExpenseFilterQuery,
  buildExpenseSort,
} = require("../src/utils/expenseQuery");
const { escapeCsvField, formatExpensesCsv } = require("../src/utils/csvExport");
const { getBudgetStatus } = require("../src/controllers/budgetController");
const { buildMonthSlots } = require("../src/controllers/analyticsController");
const { buildDemoSeedData } = require("../src/seeds/seedData");

describe("Validators & Helpers", () => {
  it("validates a complete expense payload and rounds amount to 2 decimals", () => {
    const result = validateExpensePayload({
      title: "  Lunch Special  ",
      amount: 245.678,
      type: "expense",
      category: "Food & Dining",
      date: "2026-12-24",
      paymentMethod: "UPI",
      notes: "  With colleagues ",
    });

    assert.equal(result.valid, true);
    assert.equal(result.errors.length, 0);
    assert.equal(result.data.title, "Lunch Special");
    assert.equal(result.data.amount, 245.68);
    assert.equal(result.data.notes, "With colleagues");
    assert.ok(result.data.date instanceof Date);
  });

  it("rejects invalid expense payloads", () => {
    const result = validateExpensePayload({
      title: "",
      amount: -50,
      type: "transfer",
      category: "",
      date: "not-a-date",
    });

    assert.equal(result.valid, false);
    assert.ok(result.errors.length >= 4);
  });

  it("supports partial validation for expense updates", () => {
    const result = validateExpensePayload({ amount: 99.5 }, { partial: true });
    assert.equal(result.valid, true);
    assert.deepEqual(result.data, { amount: 99.5 });
  });

  it("validates monthly budget payloads", () => {
    const ok = validateBudgetPayload({
      category: "Groceries",
      month: 12,
      year: 2026,
      limit: 5000,
    });
    assert.equal(ok.valid, true);

    const bad = validateBudgetPayload({
      category: "",
      month: 13,
      year: 1990,
      limit: 0,
    });
    assert.equal(bad.valid, false);
    assert.equal(bad.errors.length, 4);
  });

  it("clamps parsePositiveInt within bounds", () => {
    assert.equal(parsePositiveInt("25", 10, { min: 1, max: 20 }), 20);
    assert.equal(parsePositiveInt("abc", 10, { min: 1, max: 20 }), 10);
    assert.equal(parsePositiveInt("-5", 10, { min: 1, max: 20 }), 10);
  });
});

describe("Expense Query Builder", () => {
  it("builds multi-criteria filters and escapes regex characters", () => {
    const filter = buildExpenseFilterQuery("user123", {
      type: "expense",
      category: "Food & Dining,Groceries",
      search: "cafe (main)+",
      startDate: "2026-12-01",
      endDate: "2026-12-24",
      minAmount: "100",
      maxAmount: "2000",
    });

    assert.equal(filter.user, "user123");
    assert.equal(filter.type, "expense");
    assert.deepEqual(filter.category, { $in: ["Food & Dining", "Groceries"] });
    assert.equal(filter.$or.length, 3);
    assert.ok(filter.$or[0].title.test("Cafe (Main)+"));
    assert.equal(filter.date.$gte.toISOString(), "2026-12-01T00:00:00.000Z");
    assert.equal(filter.date.$lte.toISOString(), "2026-12-24T23:59:59.999Z");
    assert.deepEqual(filter.amount, { $gte: 100, $lte: 2000 });
  });

  it("allows only whitelisted sort fields", () => {
    assert.deepEqual(buildExpenseSort({ sortBy: "amount", sortOrder: "asc" }), {
      amount: 1,
      createdAt: -1,
    });
    assert.deepEqual(buildExpenseSort({ sortBy: "__proto__", sortOrder: "asc" }), {
      date: 1,
      createdAt: -1,
    });
  });
});

describe("CSV Export & Analytics Helpers", () => {
  it("escapes CSV fields and neutralizes formula injection", () => {
    assert.equal(escapeCsvField("Cafe, Lunch"), '"Cafe, Lunch"');
    assert.equal(escapeCsvField('Say "Hi"'), '"Say ""Hi"""');
    assert.equal(escapeCsvField("=SUM(A1:A2)"), "'=SUM(A1:A2)");
    assert.equal(escapeCsvField("-42.50"), "-42.50");
  });

  it("formats expenses into RFC 4180 CSV", () => {
    const csv = formatExpensesCsv([
      {
        date: "2026-12-24T00:00:00.000Z",
        title: "Coffee, Pastry",
        type: "expense",
        category: "Food & Dining",
        amount: 320,
        paymentMethod: "UPI",
        notes: "Morning snack",
      },
    ]);

    const lines = csv.split("\r\n");
    assert.equal(lines.length, 2);
    assert.equal(
      lines[0],
      "Date,Title,Type,Category,Amount,Payment Method,Notes"
    );
    assert.equal(
      lines[1],
      '2026-12-24,"Coffee, Pastry",expense,Food & Dining,320.00,UPI,Morning snack'
    );
  });

  it("computes budget status thresholds accurately", () => {
    assert.deepEqual(getBudgetStatus(400, 1000), { percentage: 40, status: "ok" });
    assert.deepEqual(getBudgetStatus(850, 1000), {
      percentage: 85,
      status: "warning",
    });
    assert.deepEqual(getBudgetStatus(1200, 1000), {
      percentage: 120,
      status: "exceeded",
    });
  });

  it("builds chronological monthly slots across year boundaries", () => {
    const slots = buildMonthSlots(2, 2026, 4);
    assert.deepEqual(
      slots.map((s) => `${s.year}-${s.month}`),
      ["2025-11", "2025-12", "2026-1", "2026-2"]
    );
  });

  it("generates demo seed transactions and budgets", () => {
    const data = buildDemoSeedData("507f1f77bcf86cd799439011");
    assert.ok(data.transactions.length >= 15);
    assert.ok(data.budgets.length >= 5);
    assert.ok(data.categories.expense.includes("Food & Dining"));
  });
});
