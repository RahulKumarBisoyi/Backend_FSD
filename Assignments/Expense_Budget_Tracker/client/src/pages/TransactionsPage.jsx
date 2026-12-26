import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { expenseService } from "../services/expenseService";
import TransactionList from "../components/TransactionList";
import TransactionModal from "../components/TransactionModal";
import FilterBar from "../components/FilterBar";

const EMPTY_FILTERS = {
  search: "",
  type: "",
  category: "",
  startDate: "",
  endDate: "",
};

function buildQueryParams(filters) {
  const params = { page: 1, limit: 10 };
  if (filters.search.trim()) params.search = filters.search.trim();
  if (filters.type) params.type = filters.type;
  if (filters.category) params.category = filters.category;
  if (filters.startDate) params.startDate = filters.startDate;
  if (filters.endDate) params.endDate = filters.endDate;
  return params;
}

export default function TransactionsPage() {
  const { user } = useAuth();
  const currency = user?.currency || "INR";

  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState(null);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await expenseService.list(buildQueryParams(filters));
      setTransactions(data.expenses || []);
    } catch (err) {
      setError(err.message || "Failed to load transactions.");
    } finally {
      setLoading(false);
    }
  }, [filters]);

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
    } else {
      await expenseService.create(payload);
    }
    await loadTransactions();
  };

  const handleDelete = async (tx) => {
    try {
      await expenseService.remove(tx._id);
      await loadTransactions();
    } catch (err) {
      setError(err.message || "Failed to delete transaction.");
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
      </header>

      {error && (
        <div className="form-alert" role="alert">
          {error}
        </div>
      )}

      <FilterBar
        filters={filters}
        categories={categories?.allCategories || []}
        onApply={(next) => setFilters(next)}
        onReset={() => setFilters(EMPTY_FILTERS)}
      />

      {loading ? (
        <div className="card" role="status" aria-live="polite">
          Loading transactions...
        </div>
      ) : transactions.length === 0 ? (
        <div className="card">
          <p className="page-subtitle">
            No transactions found. Add your first transaction to get started.
          </p>
        </div>
      ) : (
        <TransactionList
          transactions={transactions}
          currency={currency}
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
