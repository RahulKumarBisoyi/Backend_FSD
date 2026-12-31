import { Inbox } from "lucide-react";

export function LoadingSkeleton({ label = "Loading content...", rows = 3 }) {
  return (
    <div className="card skeleton-group" role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="skeleton-line"
          style={{
            inlineSize: index === 0 ? "45%" : index === rows - 1 ? "70%" : "100%",
          }}
        />
      ))}
    </div>
  );
}

export function EmptyState({
  icon = Inbox,
  title,
  description,
  action = null,
}) {
  const EmptyIcon = icon;
  return (
    <div className="card empty-state">
      <span className="empty-state__icon" aria-hidden="true">
        <EmptyIcon size={24} />
      </span>
      <h2 className="empty-state__title">{title}</h2>
      {description && <p className="empty-state__desc">{description}</p>}
      {action && <div className="empty-state__action">{action}</div>}
    </div>
  );
}
