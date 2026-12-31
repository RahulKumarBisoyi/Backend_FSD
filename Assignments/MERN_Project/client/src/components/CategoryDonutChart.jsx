import { useState } from "react";
import { formatCurrency } from "../utils/formatters";
import "../styles/charts.css";

const SLICE_COLORS = [
  "#0f766e",
  "#2563eb",
  "#d97706",
  "#dc2626",
  "#7c3aed",
  "#0891b2",
  "#65a30d",
  "#db2777",
];

export default function CategoryDonutChart({
  data = [],
  currency = "INR",
}) {
  const [activeIndex, setActiveIndex] = useState(null);

  const total = data.reduce((sum, item) => sum + (item.total || 0), 0);
  const radius = 66;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;
  const slices = data.map((item, idx) => {
    const ratio = total > 0 ? item.total / total : 0;
    const dashLength = ratio * circumference;
    const dashOffset = -cumulativeOffset;
    cumulativeOffset += dashLength;
    return {
      ...item,
      color: SLICE_COLORS[idx % SLICE_COLORS.length],
      dashLength,
      dashOffset,
    };
  });

  const activeSlice = activeIndex !== null ? slices[activeIndex] : null;

  return (
    <article className="card chart-card" aria-labelledby="donut-chart-title">
      <header className="chart-card__header">
        <h2 id="donut-chart-title" className="chart-card__title">
          Category Breakdown
        </h2>
        <span className="page-subtitle">
          {data.length} {data.length === 1 ? "category" : "categories"}
        </span>
      </header>

      {data.length === 0 ? (
        <p className="page-subtitle">
          No expense data available for this period.
        </p>
      ) : (
        <div className="donut-layout">
          <svg
            viewBox="0 0 180 180"
            className="donut-svg"
            role="img"
            aria-label={`Expense breakdown totaling ${formatCurrency(total, currency)}`}
          >
            <g transform="rotate(-90 90 90)">
              {slices.map((slice, idx) => {
                const isActive = activeIndex === idx;
                const dimmed = activeIndex !== null && !isActive;
                return (
                  <circle
                    key={slice.category}
                    cx="90"
                    cy="90"
                    r={radius}
                    className={`donut-segment ${
                      isActive ? "donut-segment--active" : ""
                    }`}
                    stroke={slice.color}
                    strokeDasharray={`${slice.dashLength} ${circumference}`}
                    strokeDashoffset={slice.dashOffset}
                    opacity={dimmed ? 0.4 : 1}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onMouseLeave={() => setActiveIndex(null)}
                  >
                    <title>
                      {slice.category}: {formatCurrency(slice.total, currency)} (
                      {slice.percentage}%)
                    </title>
                  </circle>
                );
              })}
            </g>

            <text
              x="90"
              y="84"
              textAnchor="middle"
              className="donut-center-label"
            >
              {activeSlice ? activeSlice.category : "Total Spent"}
            </text>
            <text
              x="90"
              y="104"
              textAnchor="middle"
              className="donut-center-value"
            >
              {formatCurrency(activeSlice ? activeSlice.total : total, currency)}
            </text>
          </svg>

          <ul className="chart-legend" aria-label="Category totals">
            {slices.map((slice, idx) => (
              <li key={slice.category}>
                <button
                  type="button"
                  className={`chart-legend__item ${
                    activeIndex === idx ? "chart-legend__item--active" : ""
                  }`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                  onFocus={() => setActiveIndex(idx)}
                  onBlur={() => setActiveIndex(null)}
                >
                  <span className="chart-legend__left">
                    <span
                      className="chart-legend__swatch"
                      style={{ backgroundColor: slice.color }}
                      aria-hidden="true"
                    />
                    <span>{slice.category}</span>
                  </span>
                  <span className="chart-legend__value">
                    {formatCurrency(slice.total, currency)} ({slice.percentage}%)
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
