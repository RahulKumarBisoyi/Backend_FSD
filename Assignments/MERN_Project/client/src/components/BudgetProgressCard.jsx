import { AlertTriangle, CheckCircle2, Pencil, Trash2 } from "lucide-react";
import { formatCurrency } from "../utils/formatters";
import "../styles/budgets.css";

export default function BudgetProgressCard({
  budget,
  currency = "INR",
  onEdit,
  onDelete,
}) {
  const spent = budget.spent ?? 0;
  const limit = budget.limit ?? 1;
  const remaining = budget.remaining ?? limit - spent;
  const percentage = budget.percentage ?? Math.round((spent / limit) * 1000) / 10;
  const status = budget.status || (spent > limit ? "exceeded" : percentage >= 80 ? "warning" : "ok");

  const statusMeta =
    status === "exceeded"
      ? { label: "Over budget", icon: AlertTriangle }
      : status === "warning"
      ? { label: "Near limit", icon: AlertTriangle }
      : { label: "On track", icon: CheckCircle2 };

  const StatusIcon = statusMeta.icon;
  const clampedWidth = Math.min(100, Math.max(0, percentage));

  return (
    <article className="card budget-card">
      <div className="budget-card__header">
        <div>
          <h3 className="budget-card__title">{budget.category}</h3>
          <p className="budget-card__amounts">
            {formatCurrency(spent, currency)} of{" "}
            {formatCurrency(limit, currency)}
          </p>
        </div>

        <span className={`budget-status budget-status--${status}`}>
          <StatusIcon size={14} aria-hidden="true" />
          <span>{statusMeta.label}</span>
        </span>
      </div>

      <div
        className="budget-progress"
        role="progressbar"
        aria-label={`${budget.category} budget usage`}
        aria-valuenow={Math.round(percentage)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`budget-progress__fill budget-progress__fill--${status}`}
          style={{ inlineSize: `${clampedWidth}%` }}
        />
      </div>

      <div className="budget-card__footer">
        <span>
          {remaining >= 0
            ? `${formatCurrency(remaining, currency)} left (${percentage}%)`
            : `${formatCurrency(Math.abs(remaining), currency)} over (${percentage}%)`}
        </span>

        {(onEdit || onDelete) && (
          <div className="tx-actions">
            {onEdit && (
              <button
                type="button"
                className="btn btn--icon btn--ghost"
                aria-label={`Edit ${budget.category} budget`}
                onClick={() => onEdit(budget)}
              >
                <Pencil size={16} aria-hidden="true" />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                className="btn btn--icon btn--ghost"
                aria-label={`Delete ${budget.category} budget`}
                onClick={() => onDelete(budget)}
              >
                <Trash2 size={16} aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
