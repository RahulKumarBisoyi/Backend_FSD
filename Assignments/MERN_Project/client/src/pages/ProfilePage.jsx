import { useState } from "react";
import { Save } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { formatDate } from "../utils/formatters";

const CURRENCIES = [
  { code: "INR", label: "Indian Rupee (INR ₹)" },
  { code: "USD", label: "US Dollar (USD $)" },
  { code: "EUR", label: "Euro (EUR €)" },
  { code: "GBP", label: "British Pound (GBP £)" },
];

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();

  const [name, setName] = useState(user?.name || "");
  const [currency, setCurrency] = useState(user?.currency || "INR");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await updateProfile({ name: trimmed, currency });
      toast.success("Profile & currency preferences updated.");
    } catch (err) {
      const msg = err.message || "Could not update profile.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="page-container" aria-labelledby="profile-heading">
      <header className="page-header">
        <div>
          <h1 id="profile-heading" className="page-title">
            Profile &amp; Preferences
          </h1>
          <p className="page-subtitle">
            Update your display name and default currency across all views.
          </p>
        </div>
      </header>

      <div
        style={{
          display: "grid",
          gap: "var(--space-4)",
          gridTemplateColumns: "repeat(auto-fit, minmax(18rem, 1fr))",
        }}
      >
        <form className="card form-stack" onSubmit={handleSubmit} noValidate>
          <h2 style={{ fontSize: "1.0625rem" }}>Account Preferences</h2>

          {error && (
            <div className="form-alert" role="alert">
              {error}
            </div>
          )}

          <div className="field">
            <label htmlFor="profile-name" className="field__label">
              Full name <span className="field__required" aria-hidden="true">*</span>
            </label>
            <input
              id="profile-name"
              name="name"
              type="text"
              className="field__input"
              autoComplete="name"
              required
              minLength={2}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
            />
          </div>

          <div className="field">
            <label htmlFor="profile-currency" className="field__label">
              Preferred currency
            </label>
            <select
              id="profile-currency"
              name="currency"
              className="field__select"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="btn btn--primary"
              disabled={saving}
            >
              <Save size={18} aria-hidden="true" />
              <span>{saving ? "Saving..." : "Save changes"}</span>
            </button>
          </div>
        </form>

        <article className="card form-stack" aria-labelledby="account-info-heading">
          <h2 id="account-info-heading" style={{ fontSize: "1.0625rem" }}>
            Account Details
          </h2>
          <dl
            style={{
              display: "grid",
              gap: "var(--space-3)",
              margin: 0,
            }}
          >
            <div>
              <dt className="field__hint">Email address</dt>
              <dd style={{ margin: 0, fontWeight: 600 }}>{user?.email || "—"}</dd>
            </div>
            <div>
              <dt className="field__hint">Active currency</dt>
              <dd style={{ margin: 0, fontWeight: 600 }}>
                {user?.currency || "INR"}
              </dd>
            </div>
            <div>
              <dt className="field__hint">Member since</dt>
              <dd style={{ margin: 0, fontWeight: 600 }}>
                {formatDate(user?.createdAt)}
              </dd>
            </div>
          </dl>
        </article>
      </div>
    </section>
  );
}
