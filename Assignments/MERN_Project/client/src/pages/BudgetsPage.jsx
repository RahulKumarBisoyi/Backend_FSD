import { useCallback, useEffect, useRef, useState } from "react";
import { PiggyBank } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { budgetService } from "../services/budgetService";
import { expenseService } from "../services/expenseService";
import BudgetProgressCard from "../components/BudgetProgressCard";
import { EmptyState, LoadingSkeleton } from "../components/FeedbackStates";
import { formatCurrency } from "../utils/formatters";

const MONTH_OPTIONS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const FALLBACK_CATEGORIES = [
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

export default function BudgetsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const currency = user?.currency || "INR";

  const now = new Date();
  const [month, setMonth] = useState(now.getUTCMonth() + 1);
  const [year, setYear] = useState(now.getUTCFullYear());
  const [budgets, setBudgets] = useState([]);
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState("Food & Dining");
  const [limitInput, setLimitInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const limitRef = useRef(null);

  const loadBudgets = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await budgetService.list({ month, year });
      setBudgets(data.budgets || []);
      setSummary(data.summary || null);
    } catch (err) {
      setError(err.message || "Failed to load budgets.");
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => {
    loadBudgets();
  }, [loadBudgets]);

  useEffect(() => {
    expenseService
      .getCategories()
      .then((res) => {
        if (res?.expenseCategories?.length) {
          setCategories(res.expenseCategories);
        }
      })
      .catch(() => {});
  }, []);

  const handleSaveBudget = async (event) => {
    event.preventDefault();
    const numericLimit = Number(limitInput);
    if (!Number.isFinite(numericLimit) || numericLimit < 1) {
      setError("Enter a valid monthly budget limit of at least 1.");
      limitRef.current?.focus();
      return;
    }

    setSaving(true);
    setError("");
    try {
      await budgetService.upsert({
        category: selectedCategory,
        month,
        year,
        limit: numericLimit,
      });
      toast.success(`Saved ${selectedCategory} budget for ${MONTH_OPTIONS[month - 1]} ${year}.`);
      setLimitInput("");
      await loadBudgets();
    } catch (err) {
      const msg = err.message || "Failed to save budget.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (budget) => {
    setSelectedCategory(budget.category);
    setLimitInput(String(budget.limit));
    limitRef.current?.focus();
  };

  const handleDelete = async (budget) => {
    try {
      await budgetService.remove(budget._id);
      toast.success(`Removed ${budget.category} budget.`);
      await loadBudgets();
    } catch (err) {
      const msg = err.message || "Failed to delete budget.";
      setError(msg);
      toast.error(msg);
    }
  };

  return (
    <section className="page-container" aria-labelledby="budgets-heading">
      <header className="page-header">
        <div>
          <h1 id="budgets-heading" className="page-title">
            Budgets
          </h1>
          <p className="page-subtitle">
            Set monthly category spending limits and monitor over-budget alerts.
          </p>
        </div>

        <div className="form-actions">
          <label htmlFor="budget-month" className="sr-only">
            Month
          </label>
          <select
            id="budget-month"
            className="field__select"
            style={{ inlineSize: "auto" }}
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          >
            {MONTH_OPTIONS.map((label, idx) => (
              <option key={label} value={idx + 1}>
                {label}
              </option>
            ))}
          </select>

          <label htmlFor="budget-year" className="sr-only">
            Year
          </label>
          <input
            id="budget-year"
            type="number"
            min={2000}
            max={2100}
            className="field__input"
            style={{ inlineSize: "6.5rem" }}
            value={year}
            onChange={(e) => setYear(Number(e.target.value) || now.getUTCFullYear())}
          />
        </div>
      </header>

      {error && (
        <div className="form-alert" role="alert">
          {error}
        </div>
      )}

      {summary && (
        <div className="card-grid" aria-label="Monthly budget totals">
          <article className="card stat-card">
            <span className="stat-card__label">Total Budgeted</span>
            <p className="stat-card__value">
              {formatCurrency(summary.totalLimit, currency)}
            </p>
          </article>
          <article className="card stat-card">
            <span className="stat-card__label">Spent in Budgets</span>
            <p className="stat-card__value stat-card__value--expense">
              {formatCurrency(summary.totalSpent, currency)}
            </p>
          </article>
          <article className="card stat-card">
            <span className="stat-card__label">Remaining</span>
            <p
              className={`stat-card__value ${
                summary.totalRemaining >= 0
                  ? "stat-card__value--income"
                  : "stat-card__value--expense"
              }`}
            >
              {formatCurrency(summary.totalRemaining, currency)}
            </p>
          </article>
        </div>
      )}

      <form className="card form-stack" onSubmit={handleSaveBudget}>
        <h2 style={{ fontSize: "1.0625rem" }}>Set or Update Category Limit</h2>
        <div className="form-row-2">
          <div className="field">
            <label htmlFor="budget-category" className="field__label">
              Category
            </label>
            <select
              id="budget-category"
              className="field__select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="budget-limit" className="field__label">
              Monthly Limit ({currency})
            </label>
            <input
              ref={limitRef}
              id="budget-limit"
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              className="field__input"
              placeholder="e.g. 5000"
              value={limitInput}
              onChange={(e) => setLimitInput(e.target.value)}
            />
          </div>
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn--primary"
            disabled={saving}
          >
            <PiggyBank size={18} aria-hidden="true" />
            <span>{saving ? "Saving..." : "Save Budget"}</span>
          </button>
        </div>
      </form>

      {loading ? (
        <LoadingSkeleton label="Loading budgets..." rows={4} />
      ) : budgets.length === 0 ? (
        <EmptyState
          icon={PiggyBank}
          title={`No budgets for ${MONTH_OPTIONS[month - 1]} ${year}`}
          description="Set a monthly category limit above to start tracking spending thresholds."
        />
      ) : (
        <div className="card-grid">
          {budgets.map((budget) => (
            <BudgetProgressCard
              key={budget._id}
              budget={budget}
              currency={currency}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </section>
  );
}
