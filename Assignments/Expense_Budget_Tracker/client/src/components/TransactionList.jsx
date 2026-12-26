import {
  ArrowDownRight,
  ArrowUpDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
} from "lucide-react";
import { formatCurrency, formatDate } from "../utils/formatters";
import "../styles/table.css";

function SortableHeader({ label, field, sortBy, sortOrder, onSort }) {
  const isActive = sortBy === field;
  const ariaSort = isActive
    ? sortOrder === "asc"
      ? "ascending"
      : "descending"
    : "none";

  return (
    <th scope="col" aria-sort={ariaSort}>
      <button
        type="button"
        className="th-sort-btn"
        onClick={() => onSort(field)}
      >
        <span>{label}</span>
        <ArrowUpDown size={14} aria-hidden="true" />
      </button>
    </th>
  );
}

export default function TransactionList({
  transactions = [],
  currency = "INR",
  sortBy = "date",
  sortOrder = "desc",
  pagination,
  onSort,
  onPageChange,
  onLimitChange,
  onEdit,
  onDelete,
}) {
  if (!transactions.length) {
    return null;
  }

  const page = pagination?.page || 1;
  const totalPages = pagination?.totalPages || 1;
  const total = pagination?.total ?? transactions.length;
  const limit = pagination?.limit || 10;

  return (
    <div className="table-wrapper">
      <div
        tabIndex={0}
        role="region"
        aria-labelledby="tx-table-caption"
        style={{ overflowX: "auto" }}
      >
        <table className="tx-table">
          <caption id="tx-table-caption">
            Transactions ({total})
          </caption>
          <thead>
            <tr>
              <SortableHeader
                label="Title"
                field="title"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <SortableHeader
                label="Category"
                field="category"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <th scope="col">Type</th>
              <SortableHeader
                label="Date"
                field="date"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <th scope="col">Method</th>
              <SortableHeader
                label="Amount"
                field="amount"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr key={tx._id}>
                <th scope="row" className="tx-title-cell">
                  <span>{tx.title}</span>
                  {tx.notes && <span className="tx-notes">{tx.notes}</span>}
                </th>
                <td data-label="Category">
                  <span className="category-badge">{tx.category}</span>
                </td>
                <td data-label="Type">
                  <span className={`type-badge type-badge--${tx.type}`}>
                    {tx.type === "income" ? (
                      <ArrowUpRight size={14} aria-hidden="true" />
                    ) : (
                      <ArrowDownRight size={14} aria-hidden="true" />
                    )}
                    <span>{tx.type}</span>
                  </span>
                </td>
                <td data-label="Date">{formatDate(tx.date)}</td>
                <td data-label="Method">{tx.paymentMethod || "Other"}</td>
                <td
                  data-label="Amount"
                  className={
                    tx.type === "income" ? "amount--income" : "amount--expense"
                  }
                >
                  {tx.type === "income" ? "+" : "-"}
                  {formatCurrency(tx.amount, currency)}
                </td>
                <td data-label="Actions">
                  <div className="tx-actions">
                    <button
                      type="button"
                      className="btn btn--icon btn--ghost"
                      aria-label={`Edit ${tx.title}`}
                      onClick={() => onEdit(tx)}
                    >
                      <Pencil size={16} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="btn btn--icon btn--ghost"
                      aria-label={`Delete ${tx.title}`}
                      onClick={() => onDelete(tx)}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination && (
        <nav className="pagination-bar" aria-label="Transactions pagination">
          <span className="pagination-bar__info">
            Page {page} of {totalPages} · {total} total
          </span>

          <div className="pagination-bar__controls">
            <label htmlFor="tx-page-size" className="sr-only">
              Rows per page
            </label>
            <select
              id="tx-page-size"
              className="field__select"
              style={{ minBlockSize: "2.25rem", inlineSize: "auto" }}
              value={limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
            >
              <option value={10}>10 / page</option>
              <option value={20}>20 / page</option>
              <option value={50}>50 / page</option>
            </select>

            <button
              type="button"
              className="btn"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              aria-label="Previous page"
            >
              <ChevronLeft size={16} aria-hidden="true" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              className="btn"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              aria-label="Next page"
            >
              <span>Next</span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
