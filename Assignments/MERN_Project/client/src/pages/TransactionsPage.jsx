import { useCallback, useEffect, useState } from "react";
import { Download, Plus } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { expenseService } from "../services/expenseService";
import TransactionList from "../components/TransactionList";
import TransactionModal from "../components/TransactionModal";
import FilterBar from "../components/FilterBar";
import { EmptyState, LoadingSkeleton } from "../components/FeedbackStates";

const EMPTY_FILTERS = {
  search: "",
  type: "",
  category: "",
  startDate: "",
  endDate: "",
};

function buildQueryParams(filters, { page, limit, sortBy, sortOrder }) {
  const params = { page, limit, sortBy, sortOrder };
  if (filters.search.trim()) params.search = filters.search.trim();
  if (filters.type) params.type = filters.type;
  if (filters.category) params.category = filters.category;
  if (filters.startDate) params.startDate = filters.startDate;
  if (filters.endDate) params.endDate = filters.endDate;
  return params;
}

export default function TransactionsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const currency = user?.currency || "INR";

  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [categories, setCategories] = useState(null);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await expenseService.list(
        buildQueryParams(filters, { page, limit, sortBy, sortOrder })
      );
      setTransactions(data.expenses || []);
      setPagination(data.pagination || null);
    } catch (err) {
      setError(err.message || "Failed to load transactions.");
    } finally {
      setLoading(false);
    }
  }, [filters, page, limit, sortBy, sortOrder]);

  useEffect(() => {
    loadTransactions();
    expenseService
      .getCategories()
      .then(setCategories)
      .catch(() => {});
  }, [loadTransactions]);

  const handleSave = async (payload, id) => {
    if (id) {
      await expenseService.update(id, payload);
      toast.success("Transaction updated.");
    } else {
      await expenseService.create(payload);
      toast.success("Transaction added.");
    }
    await loadTransactions();
  };

  const handleDelete = async (tx) => {
    try {
      await expenseService.remove(tx._id);
      toast.success(`Deleted "${tx.title}".`);
      await loadTransactions();
    } catch (err) {
      const msg = err.message || "Failed to delete transaction.";
      setError(msg);
      toast.error(msg);
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    setError("");
    try {
      const params = buildQueryParams(filters, {
        page: 1,
        limit: 5000,
        sortBy,
        sortOrder,
      });
      delete params.page;
      delete params.limit;

      const blob = await expenseService.exportCsv(params);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `expenses-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || "Failed to export CSV.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <section className="page-container" aria-labelledby="transactions-heading">
      <header className="page-header">
        <div>
          <h1 id="transactions-heading" className="page-title">
            Transactions
          </h1>
          <p className="page-subtitle">
            Track, filter, edit, and export your income and expenses.
          </p>
        </div>
        <div className="form-actions">
          <button
            type="button"
            className="btn"
            disabled={exporting || transactions.length === 0}
            onClick={handleExportCsv}
          >
            <Download size={18} aria-hidden="true" />
            <span>{exporting ? "Exporting..." : "Export CSV"}</span>
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              setEditingTx(null);
              setModalOpen(true);
            }}
          >
            <Plus size={18} aria-hidden="true" />
            <span>Add Transaction</span>
          </button>
        </div>
      </header>

      {error && (
        <div className="form-alert" role="alert">
          {error}
        </div>
      )}

      <FilterBar
        filters={filters}
        categories={categories?.allCategories || []}
        onApply={(next) => {
          setPage(1);
          setFilters(next);
        }}
        onReset={() => {
          setPage(1);
          setFilters(EMPTY_FILTERS);
        }}
      />

      {loading ? (
        <LoadingSkeleton label="Loading transactions..." rows={5} />
      ) : transactions.length === 0 ? (
        <EmptyState
          title="No matching transactions"
          description="Try adjusting your filters or add a new income or expense."
          action={
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                setEditingTx(null);
                setModalOpen(true);
              }}
            >
              <Plus size={18} aria-hidden="true" />
              <span>Add Transaction</span>
            </button>
          }
        />
      ) : (
        <TransactionList
          transactions={transactions}
          currency={currency}
          sortBy={sortBy}
          sortOrder={sortOrder}
          pagination={pagination}
          onSort={(field) => {
            setPage(1);
            if (sortBy === field) {
              setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
            } else {
              setSortBy(field);
              setSortOrder("desc");
            }
          }}
          onPageChange={setPage}
          onLimitChange={(nextLimit) => {
            setPage(1);
            setLimit(nextLimit);
          }}
          onEdit={(tx) => {
            setEditingTx(tx);
            setModalOpen(true);
          }}
          onDelete={handleDelete}
        />
      )}

      <TransactionModal
        isOpen={modalOpen}
        initialTransaction={editingTx}
        categories={categories}
        onClose={() => {
          setModalOpen(false);
          setEditingTx(null);
        }}
        onSave={handleSave}
      />
    </section>
  );
}
