import { useState } from "react";
import { RotateCcw, Search } from "lucide-react";

const INITIAL_FILTERS = {
  search: "",
  type: "",
  category: "",
  startDate: "",
  endDate: "",
};

export default function FilterBar({
  filters = INITIAL_FILTERS,
  categories = [],
  onApply,
  onReset,
}) {
  const [draft, setDraft] = useState(filters);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setDraft((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onApply(draft);
  };

  const handleReset = () => {
    setDraft(INITIAL_FILTERS);
    onReset();
  };

  return (
    <search aria-label="Filter transactions">
      <form className="card form-stack" onSubmit={handleSubmit}>
        <div
          style={{
            display: "grid",
            gap: "var(--space-3)",
            gridTemplateColumns: "repeat(auto-fit, minmax(11rem, 1fr))",
          }}
        >
          <div className="field">
            <label htmlFor="filter-search" className="field__label">
              Search
            </label>
            <input
              id="filter-search"
              name="search"
              type="search"
              className="field__input"
              placeholder="Title, category, notes..."
              spellCheck={false}
              enterKeyHint="search"
              value={draft.search}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="filter-type" className="field__label">
              Type
            </label>
            <select
              id="filter-type"
              name="type"
              className="field__select"
              value={draft.type}
              onChange={handleChange}
            >
              <option value="">All types</option>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="filter-category" className="field__label">
              Category
            </label>
            <select
              id="filter-category"
              name="category"
              className="field__select"
              value={draft.category}
              onChange={handleChange}
            >
              <option value="">All categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="filter-start" className="field__label">
              From date
            </label>
            <input
              id="filter-start"
              name="startDate"
              type="date"
              className="field__input"
              value={draft.startDate}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="filter-end" className="field__label">
              To date
            </label>
            <input
              id="filter-end"
              name="endDate"
              type="date"
              className="field__input"
              value={draft.endDate}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn" onClick={handleReset}>
            <RotateCcw size={16} aria-hidden="true" />
            <span>Reset</span>
          </button>
          <button type="submit" className="btn btn--primary">
            <Search size={16} aria-hidden="true" />
            <span>Apply filters</span>
          </button>
        </div>
      </form>
    </search>
  );
}
