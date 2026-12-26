import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { toDateInputValue } from "../utils/formatters";
import "../styles/modal.css";

const DEFAULT_EXPENSE_CATEGORIES = [
  "Food & Dining",
  "Groceries",
  "Rent & Utilities",
  "Transportation",
  "Shopping",
  "Entertainment",
  "Healthcare",
  "Education",
  "Travel",
  "Bills & Subscriptions",
  "Other",
];

const DEFAULT_INCOME_CATEGORIES = [
  "Salary",
  "Freelance",
  "Business",
  "Investments",
  "Gift",
  "Refund",
  "Other",
];

const DEFAULT_PAYMENT_METHODS = [
  "UPI",
  "Card",
  "Bank Transfer",
  "Cash",
  "Other",
];

function getInitialValues(initialTransaction) {
  if (!initialTransaction) {
    return {
      title: "",
      amount: "",
      type: "expense",
      category: "Food & Dining",
      date: toDateInputValue(),
      paymentMethod: "UPI",
      notes: "",
    };
  }
  return {
    title: initialTransaction.title || "",
    amount:
      initialTransaction.amount !== undefined
        ? String(initialTransaction.amount)
        : "",
    type: initialTransaction.type || "expense",
    category: initialTransaction.category || "Other",
    date: toDateInputValue(initialTransaction.date),
    paymentMethod: initialTransaction.paymentMethod || "UPI",
    notes: initialTransaction.notes || "",
  };
}

function validateTransaction(values) {
  const errors = {};
  if (!values.title.trim()) {
    errors.title = "Title is required.";
  } else if (values.title.trim().length > 100) {
    errors.title = "Title cannot exceed 100 characters.";
  }

  const amount = Number(values.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    errors.amount = "Enter an amount greater than 0.";
  }

  if (!values.category.trim()) {
    errors.category = "Select a category.";
  }

  if (!values.date) {
    errors.date = "Select a valid date.";
  }

  return errors;
}

export default function TransactionModal({
  isOpen,
  initialTransaction = null,
  categories,
  onClose,
  onSave,
}) {
  const dialogRef = useRef(null);
  const titleRef = useRef(null);
  const pressedOutsideRef = useRef(false);

  const [values, setValues] = useState(() =>
    getInitialValues(initialTransaction)
  );
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isEditing = Boolean(initialTransaction?._id);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      setValues(getInitialValues(initialTransaction));
      setErrors({});
      setServerError("");
      if (!dialog.open) {
        dialog.showModal();
      }
      requestAnimationFrame(() => titleRef.current?.focus());
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, initialTransaction]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    const handleClose = () => {
      onClose();
    };

    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [onClose]);

  const expenseCats =
    categories?.expenseCategories || DEFAULT_EXPENSE_CATEGORIES;
  const incomeCats = categories?.incomeCategories || DEFAULT_INCOME_CATEGORIES;
  const paymentMethods = categories?.paymentMethods || DEFAULT_PAYMENT_METHODS;
  const activeCategories =
    values.type === "income" ? incomeCats : expenseCats;

  const isOutsideDialog = (event, dialog) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };

  const handlePointerDown = (event) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    pressedOutsideRef.current = isOutsideDialog(event, dialog);
  };

  const handlePointerUp = (event) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (pressedOutsideRef.current && isOutsideDialog(event, dialog)) {
      dialog.close();
    }
    pressedOutsideRef.current = false;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "type") {
        const list = value === "income" ? incomeCats : expenseCats;
        if (!list.includes(prev.category)) {
          next.category = list[0] || "Other";
        }
      }
      return next;
    });
    setServerError("");
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateTransaction(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.title) titleRef.current?.focus();
      return;
    }

    setSubmitting(true);
    setServerError("");
    try {
      await onSave(
        {
          title: values.title.trim(),
          amount: Number(values.amount),
          type: values.type,
          category: values.category,
          date: values.date,
          paymentMethod: values.paymentMethod,
          notes: values.notes.trim(),
        },
        initialTransaction?._id || null
      );
      dialogRef.current?.close();
    } catch (error) {
      setServerError(error.message || "Could not save transaction.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="modal-dialog"
      aria-labelledby="tx-modal-title"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      <div className="modal-dialog__body">
        <header className="modal-dialog__header">
          <h1 id="tx-modal-title" className="modal-dialog__title">
            {isEditing ? "Edit Transaction" : "Add Transaction"}
          </h1>
          <button
            type="button"
            className="btn btn--icon btn--ghost"
            aria-label="Close transaction dialog"
            onClick={() => dialogRef.current?.close()}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        {serverError && (
          <div className="form-alert" role="alert">
            {serverError}
          </div>
        )}

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="field__label" style={{ marginBlockEnd: "0.5rem" }}>
              Transaction type
            </legend>
            <div className="type-switch">
              <label className="type-switch__option">
                <input
                  type="radio"
                  name="type"
                  value="expense"
                  checked={values.type === "expense"}
                  onChange={handleChange}
                />
                <span>Expense</span>
              </label>
              <label className="type-switch__option">
                <input
                  type="radio"
                  name="type"
                  value="income"
                  checked={values.type === "income"}
                  onChange={handleChange}
                />
                <span>Income</span>
              </label>
            </div>
          </fieldset>

          <div className="field">
            <label htmlFor="tx-title" className="field__label">
              Title <span className="field__required" aria-hidden="true">*</span>
            </label>
            <input
              ref={titleRef}
              id="tx-title"
              name="title"
              type="text"
              className="field__input"
              required
              maxLength={100}
              autoFocus
              value={values.title}
              onChange={handleChange}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? "tx-title-err" : undefined}
            />
            {errors.title && (
              <span id="tx-title-err" className="field__error">
                {errors.title}
              </span>
            )}
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="tx-amount" className="field__label">
                Amount <span className="field__required" aria-hidden="true">*</span>
              </label>
              <input
                id="tx-amount"
                name="amount"
                type="number"
                step="0.01"
                min="0.01"
                inputMode="decimal"
                className="field__input"
                required
                value={values.amount}
                onChange={handleChange}
                aria-invalid={Boolean(errors.amount)}
                aria-describedby={errors.amount ? "tx-amount-err" : undefined}
              />
              {errors.amount && (
                <span id="tx-amount-err" className="field__error">
                  {errors.amount}
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="tx-date" className="field__label">
                Date <span className="field__required" aria-hidden="true">*</span>
              </label>
              <input
                id="tx-date"
                name="date"
                type="date"
                className="field__input"
                required
                value={values.date}
                onChange={handleChange}
                aria-invalid={Boolean(errors.date)}
                aria-describedby={errors.date ? "tx-date-err" : undefined}
              />
              {errors.date && (
                <span id="tx-date-err" className="field__error">
                  {errors.date}
                </span>
              )}
            </div>
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="tx-category" className="field__label">
                Category
              </label>
              <select
                id="tx-category"
                name="category"
                className="field__select"
                value={values.category}
                onChange={handleChange}
              >
                {activeCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="tx-payment" className="field__label">
                Payment method
              </label>
              <select
                id="tx-payment"
                name="paymentMethod"
                className="field__select"
                value={values.paymentMethod}
                onChange={handleChange}
              >
                {paymentMethods.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="tx-notes" className="field__label">
              Notes
            </label>
            <textarea
              id="tx-notes"
              name="notes"
              className="field__textarea"
              maxLength={500}
              value={values.notes}
              onChange={handleChange}
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn"
              onClick={() => dialogRef.current?.close()}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={submitting}
            >
              {submitting
                ? "Saving..."
                : isEditing
                ? "Save changes"
                : "Add transaction"}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
