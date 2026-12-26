import { ArrowDownRight, ArrowUpRight, Pencil, Trash2 } from "lucide-react";
import { formatCurrency, formatDate } from "../utils/formatters";
import "../styles/table.css";

export default function TransactionList({
  transactions = [],
  currency = "INR",
  onEdit,
  onDelete,
}) {
  if (!transactions.length) {
    return null;
  }

  return (
    <div
      tabIndex={0}
      role="region"
      aria-labelledby="tx-table-caption"
      className="table-wrapper"
    >
      <table className="tx-table">
        <caption id="tx-table-caption">Transactions</caption>
        <thead>
          <tr>
            <th scope="col">Title</th>
            <th scope="col">Category</th>
            <th scope="col">Type</th>
            <th scope="col">Date</th>
            <th scope="col">Method</th>
            <th scope="col">Amount</th>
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
  );
}
