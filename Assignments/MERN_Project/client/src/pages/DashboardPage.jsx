import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { analyticsService } from "../services/analyticsService";
import SummaryCards from "../components/SummaryCards";
import CategoryDonutChart from "../components/CategoryDonutChart";
import MonthlyTrendChart from "../components/MonthlyTrendChart";
import { LoadingSkeleton } from "../components/FeedbackStates";
import { formatCurrency, formatDate } from "../utils/formatters";
import "../styles/dashboard.css";

export default function DashboardPage() {
  const { user } = useAuth();
  const currency = user?.currency || "INR";

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    analyticsService
      .getSummary()
      .then((data) => {
        if (active) {
          setSummary(data);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Failed to load dashboard summary.");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="page-container" aria-labelledby="dashboard-heading">
      <header className="page-header">
        <div>
          <h1 id="dashboard-heading" className="page-title">
            Dashboard
          </h1>
          <p className="page-subtitle">
            Monthly overview of your income, expenses, and net balance.
          </p>
        </div>
        <Link to="/transactions" className="btn btn--primary">
          Manage Transactions
        </Link>
      </header>

      {error && (
        <div className="form-alert" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingSkeleton label="Loading dashboard summary..." rows={4} />
      ) : (
        <>
          <SummaryCards overview={summary?.overview} currency={currency} />

          <div
            style={{
              display: "grid",
              gap: "var(--space-4)",
              gridTemplateColumns: "repeat(auto-fit, minmax(20rem, 1fr))",
            }}
          >
            <CategoryDonutChart
              data={summary?.categoryBreakdown || []}
              currency={currency}
            />
            <MonthlyTrendChart
              data={summary?.monthlyTrend || []}
              currency={currency}
            />
          </div>

          <section className="card" aria-labelledby="recent-heading">
            <header className="page-header" style={{ marginBlockEnd: "1rem" }}>
              <h2 id="recent-heading" style={{ fontSize: "1.125rem" }}>
                Recent Transactions
              </h2>
              <Link to="/transactions" className="auth-link">
                View all
              </Link>
            </header>

            {summary?.recentTransactions?.length ? (
              <ul className="recent-list">
                {summary.recentTransactions.map((tx) => (
                  <li key={tx._id} className="recent-item">
                    <div>
                      <p className="recent-item__title">{tx.title}</p>
                      <p className="recent-item__meta">
                        {tx.category} · {formatDate(tx.date)}
                      </p>
                    </div>
                    <span
                      className={
                        tx.type === "income"
                          ? "amount--income"
                          : "amount--expense"
                      }
                    >
                      {tx.type === "income" ? "+" : "-"}
                      {formatCurrency(tx.amount, currency)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="page-subtitle">
                No transactions yet. Add your first income or expense to see
                activity here.
              </p>
            )}
          </section>
        </>
      )}
    </section>
  );
}
