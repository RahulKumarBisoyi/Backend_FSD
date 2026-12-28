const { describe, it, before, after, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

const app = require("../src/app");
const env = require("../src/config/env");
const User = require("../src/models/User");
const Expense = require("../src/models/Expense");
const Budget = require("../src/models/Budget");

const MOCK_USER_ID = "507f1f77bcf86cd799439011";
const MOCK_EXPENSE_ID = "507f1f77bcf86cd799439022";

function makeToken(userId = MOCK_USER_ID) {
  return jwt.sign({ id: userId }, env.jwtSecret, { expiresIn: "1h" });
}

function mockFindByIdAuth(t) {
  t.mock.method(User, "findById", () => ({
    select: async () => ({
      _id: MOCK_USER_ID,
      name: "Test User",
      email: "test@example.com",
      currency: "INR",
      createdAt: new Date("2026-12-22T00:00:00.000Z"),
    }),
  }));
}

describe("API Integration Tests", () => {
  let server;
  let baseUrl;

  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, "127.0.0.1", () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  afterEach((t) => {
    t.mock.restoreAll();
  });

  it("GET /api/health returns 200 status ok and security headers", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.status, "ok");
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("x-frame-options"), "DENY");
    assert.equal(res.headers.get("x-powered-by"), null);
  });

  it("returns 404 JSON for unknown routes", async () => {
    const res = await fetch(`${baseUrl}/api/non-existent`);
    const body = await res.json();
    assert.equal(res.status, 404);
    assert.match(body.message, /Route not found/);
  });

  it("blocks protected routes when Authorization header is missing", async () => {
    const endpoints = [
      "/api/expenses",
      "/api/budgets",
      "/api/analytics/summary",
      "/api/expenses/export",
    ];

    for (const path of endpoints) {
      const res = await fetch(`${baseUrl}${path}`);
      assert.equal(res.status, 401, `Expected 401 for ${path}`);
    }
  });

  it("POST /api/auth/register validates input", async () => {
    const badRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "a@b.com" }),
    });
    assert.equal(badRes.status, 400);
  });

  it("POST /api/auth/register returns 201 and JWT when user is new", async (t) => {
    t.mock.method(User, "findOne", async () => null);
    t.mock.method(User, "create", async (payload) => ({
      _id: MOCK_USER_ID,
      name: payload.name,
      email: payload.email,
      currency: payload.currency || "INR",
      createdAt: new Date("2026-12-24T00:00:00.000Z"),
    }));

    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Rahul",
        email: "rahul@example.com",
        password: "Password123",
      }),
    });
    const body = await res.json();
    assert.equal(res.status, 201);
    assert.ok(body.token);
    assert.equal(body.user.email, "rahul@example.com");
  });

  it("GET /api/expenses/categories returns default categories", async (t) => {
    mockFindByIdAuth(t);
    const res = await fetch(`${baseUrl}/api/expenses/categories`, {
      headers: { Authorization: `Bearer ${makeToken()}` },
    });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.ok(body.expenseCategories.includes("Food & Dining"));
    assert.ok(body.incomeCategories.includes("Salary"));
  });

  it("POST /api/expenses validates payload and creates transaction", async (t) => {
    mockFindByIdAuth(t);
    const token = makeToken();

    const invalidRes = await fetch(`${baseUrl}/api/expenses`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title: "", amount: -10 }),
    });
    assert.equal(invalidRes.status, 400);

    t.mock.method(Expense, "create", async (doc) => ({
      _id: MOCK_EXPENSE_ID,
      ...doc,
    }));

    const validRes = await fetch(`${baseUrl}/api/expenses`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: "Grocery Run",
        amount: 650,
        type: "expense",
        category: "Groceries",
        date: "2026-12-24",
      }),
    });
    const body = await validRes.json();
    assert.equal(validRes.status, 201);
    assert.equal(body.expense.title, "Grocery Run");
    assert.equal(body.expense.amount, 650);
  });

  it("GET /api/expenses returns paginated list and summary", async (t) => {
    mockFindByIdAuth(t);
    const items = [
      {
        _id: MOCK_EXPENSE_ID,
        title: "Metro Pass",
        amount: 500,
        type: "expense",
        category: "Transportation",
        date: new Date("2026-12-24T00:00:00.000Z"),
      },
    ];

    t.mock.method(Expense, "find", () => ({
      sort: () => ({
        skip: () => ({
          limit: () => ({
            lean: async () => items,
          }),
        }),
      }),
    }));
    t.mock.method(Expense, "countDocuments", async () => 1);
    t.mock.method(Expense, "aggregate", async () => [
      { _id: "income", total: 10000 },
      { _id: "expense", total: 500 },
    ]);

    const res = await fetch(`${baseUrl}/api/expenses?page=1&limit=10`, {
      headers: { Authorization: `Bearer ${makeToken()}` },
    });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.expenses.length, 1);
    assert.equal(body.pagination.total, 1);
    assert.equal(body.summary.balance, 9500);
  });

  it("GET /api/expenses/export returns CSV attachment", async (t) => {
    mockFindByIdAuth(t);
    t.mock.method(Expense, "find", () => ({
      sort: () => ({
        limit: () => ({
          lean: async () => [
            {
              date: "2026-12-24T00:00:00.000Z",
              title: "Team Lunch",
              type: "expense",
              category: "Food & Dining",
              amount: 1200,
              paymentMethod: "Card",
              notes: "Client sync",
            },
          ],
        }),
      }),
    }));

    const res = await fetch(`${baseUrl}/api/expenses/export?type=expense`, {
      headers: { Authorization: `Bearer ${makeToken()}` },
    });
    const text = await res.text();
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /text\/csv/);
    assert.match(res.headers.get("content-disposition"), /attachment; filename="expenses-/);
    assert.match(text, /Team Lunch/);
  });

  it("PUT & DELETE /api/expenses/:id enforce ObjectId validation and ownership", async (t) => {
    mockFindByIdAuth(t);
    const token = makeToken();

    const badIdRes = await fetch(`${baseUrl}/api/expenses/invalid-id`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title: "Updated" }),
    });
    assert.equal(badIdRes.status, 400);

    t.mock.method(Expense, "findOneAndUpdate", async () => null);
    const notFoundRes = await fetch(`${baseUrl}/api/expenses/${MOCK_EXPENSE_ID}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title: "Updated" }),
    });
    assert.equal(notFoundRes.status, 404);

    t.mock.method(Expense, "findOneAndDelete", async () => ({
      _id: MOCK_EXPENSE_ID,
    }));
    const deleteRes = await fetch(`${baseUrl}/api/expenses/${MOCK_EXPENSE_ID}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(deleteRes.status, 200);
  });

  it("GET /api/budgets and GET /api/analytics/summary return aggregated views", async (t) => {
    mockFindByIdAuth(t);
    const token = makeToken();

    t.mock.method(Budget, "find", () => ({
      sort: () => ({
        lean: async () => [
          {
            _id: "507f1f77bcf86cd799439033",
            category: "Food & Dining",
            month: 12,
            year: 2026,
            limit: 5000,
          },
        ],
      }),
    }));
    t.mock.method(Expense, "aggregate", async () => [
      { _id: "Food & Dining", spent: 4250, transactionCount: 4 },
    ]);

    const budgetRes = await fetch(`${baseUrl}/api/budgets?month=12&year=2026`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const budgetBody = await budgetRes.json();
    assert.equal(budgetRes.status, 200);
    assert.equal(budgetBody.budgets[0].status, "warning");
    assert.equal(budgetBody.budgets[0].remaining, 750);

    t.mock.method(Expense, "aggregate", async () => []);
    t.mock.method(Expense, "find", () => ({
      sort: () => ({
        limit: () => ({
          lean: async () => [],
        }),
      }),
    }));

    const analyticsRes = await fetch(
      `${baseUrl}/api/analytics/summary?month=12&year=2026&months=3`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const analyticsBody = await analyticsRes.json();
    assert.equal(analyticsRes.status, 200);
    assert.equal(analyticsBody.monthlyTrend.length, 3);
    assert.equal(analyticsBody.overview.balance, 0);
  });
});
