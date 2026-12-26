import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { analyticsService } from "../services/analyticsService";
import SummaryCards from "../components/SummaryCards";
import CategoryDonutChart from "../components/CategoryDonutChart";
import MonthlyTrendChart from "../components/MonthlyTrendChart";
import { LoadingSkeleton } from "../components/FeedbackStates";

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

export default function AnalyticsPage() {
  const { user } = useAuth();
  const currency = user?.currency || "INR";

  const now = new Date();
  const [month, setMonth] = useState(now.getUTCMonth() + 1);
  const [year, setYear] = useState(now.getUTCFullYear());
  const [monthsWindow, setMonthsWindow] = useState(6);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await analyticsService.getSummary({
        month,
        year,
        months: monthsWindow,
      });
      setSummary(data);
    } catch (err) {
      setError(err.message || "Failed to load analytics.");
    } finally {
      setLoading(false);
    }
  }, [month, year, monthsWindow]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  return (
    <section className="page-container" aria-labelledby="analytics-heading">
      <header className="page-header">
        <div>
          <h1 id="analytics-heading" className="page-title">
            Analytics
          </h1>
          <p className="page-subtitle">
            Explore spending breakdown and income vs. expense trends.
          </p>
        </div>

        <div className="form-actions">
          <label htmlFor="analytics-month" className="sr-only">
            Month
          </label>
          <select
            id="analytics-month"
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

          <label htmlFor="analytics-year" className="sr-only">
            Year
          </label>
          <input
            id="analytics-year"
            type="number"
            min={2000}
            max={2100}
            className="field__input"
            style={{ inlineSize: "6.5rem" }}
            value={year}
            onChange={(e) =>
              setYear(Number(e.target.value) || now.getUTCFullYear())
            }
          />

          <label htmlFor="analytics-window" className="sr-only">
            Trend window
          </label>
          <select
            id="analytics-window"
            className="field__select"
            style={{ inlineSize: "auto" }}
            value={monthsWindow}
            onChange={(e) => setMonthsWindow(Number(e.target.value))}
          >
            <option value={3}>Last 3 months</option>
            <option value={6}>Last 6 months</option>
            <option value={12}>Last 12 months</option>
          </select>
        </div>
      </header>

      {error && (
        <div className="form-alert" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingSkeleton label="Loading analytics charts..." rows={5} />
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
        </>
      )}
    </section>
  );
}
