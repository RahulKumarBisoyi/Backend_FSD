import { useState } from "react";
import { formatCurrency } from "../utils/formatters";
import "../styles/charts.css";

function formatCompactAxis(value) {
  if (value >= 100000) return `${Math.round(value / 1000)}k`;
  if (value >= 1000) return `${(value / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(Math.round(value));
}

export default function MonthlyTrendChart({
  data = [],
  currency = "INR",
}) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const maxValue = Math.max(
    100,
    ...data.flatMap((d) => [d.income || 0, d.expense || 0])
  );

  const svgWidth = 560;
  const svgHeight = 240;
  const padLeft = 48;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 36;
  const plotWidth = svgWidth - padLeft - padRight;
  const plotHeight = svgHeight - padTop - padBottom;

  const groupWidth = data.length > 0 ? plotWidth / data.length : plotWidth;
  const barWidth = Math.min(24, Math.max(10, groupWidth * 0.28));
  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  const activePoint =
    hoveredIndex !== null ? data[hoveredIndex] : data[data.length - 1] || null;

  return (
    <article className="card chart-card" aria-labelledby="trend-chart-title">
      <header className="chart-card__header">
        <h2 id="trend-chart-title" className="chart-card__title">
          Monthly Income vs. Expenses
        </h2>
        {activePoint && (
          <span className="page-subtitle">
            {activePoint.label}: +{formatCurrency(activePoint.income, currency)} / -
            {formatCurrency(activePoint.expense, currency)}
          </span>
        )}
      </header>

      {data.length === 0 ? (
        <p className="page-subtitle">
          No monthly trend data available yet.
        </p>
      ) : (
        <>
          <div className="trend-svg-wrap">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="trend-svg"
              role="img"
              aria-label="Grouped bar chart comparing monthly income and expenses"
            >
              {yTicks.map((ratio) => {
                const y = padTop + plotHeight * (1 - ratio);
                return (
                  <g key={ratio}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={svgWidth - padRight}
                      y2={y}
                      className="trend-grid-line"
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="trend-axis-label"
                    >
                      {formatCompactAxis(maxValue * ratio)}
                    </text>
                  </g>
                );
              })}

              {data.map((item, idx) => {
                const centerX = padLeft + groupWidth * (idx + 0.5);
                const incomeHeight = ((item.income || 0) / maxValue) * plotHeight;
                const expenseHeight = ((item.expense || 0) / maxValue) * plotHeight;
                const incomeY = padTop + plotHeight - incomeHeight;
                const expenseY = padTop + plotHeight - expenseHeight;

                return (
                  <g
                    key={`${item.year}-${item.month}`}
                    tabIndex={0}
                    onMouseEnter={() => setHoveredIndex(idx)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    onFocus={() => setHoveredIndex(idx)}
                    onBlur={() => setHoveredIndex(null)}
                  >
                    <rect
                      x={centerX - barWidth - 3}
                      y={incomeY}
                      width={barWidth}
                      height={Math.max(2, incomeHeight)}
                      rx="4"
                      fill="var(--income)"
                      className="trend-bar"
                    >
                      <title>
                        {item.label} Income: {formatCurrency(item.income, currency)}
                      </title>
                    </rect>
                    <rect
                      x={centerX + 3}
                      y={expenseY}
                      width={barWidth}
                      height={Math.max(2, expenseHeight)}
                      rx="4"
                      fill="var(--expense)"
                      className="trend-bar"
                    >
                      <title>
                        {item.label} Expense: {formatCurrency(item.expense, currency)}
                      </title>
                    </rect>
                    <text
                      x={centerX}
                      y={svgHeight - 10}
                      textAnchor="middle"
                      className="trend-axis-label"
                    >
                      {item.label.split(" ")[0]}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="trend-legend">
            <div className="trend-legend__keys">
              <span className="trend-legend__key">
                <span
                  className="chart-legend__swatch"
                  style={{ backgroundColor: "var(--income)" }}
                  aria-hidden="true"
                />
                <span>Income</span>
              </span>
              <span className="trend-legend__key">
                <span
                  className="chart-legend__swatch"
                  style={{ backgroundColor: "var(--expense)" }}
                  aria-hidden="true"
                />
                <span>Expenses</span>
              </span>
            </div>
            <span className="page-subtitle">
              Hover or focus a month to inspect totals
            </span>
          </div>
        </>
      )}
    </article>
  );
}
