import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, UserPlus } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { BrandMark } from "../components/Sidebar";

const EMAIL_RE = /^\S+@\S+\.\S+$/;
const CURRENCIES = [
  { code: "INR", label: "INR (₹)" },
  { code: "USD", label: "USD ($)" },
  { code: "EUR", label: "EUR (€)" },
  { code: "GBP", label: "GBP (£)" },
];

function validateRegister(values) {
  const errors = {};
  const trimmedName = values.name.trim();
  if (!trimmedName) {
    errors.name = "Full name is required.";
  } else if (trimmedName.length < 2) {
    errors.name = "Name must be at least 2 characters.";
  }

  if (!values.email.trim()) {
    errors.email = "Email address is required.";
  } else if (!EMAIL_RE.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.password) {
    errors.password = "Password is required.";
  } else if (values.password.length < 6) {
    errors.password = "Password must be at least 6 characters.";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Please confirm your password.";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({
    name: "",
    email: "",
    currency: "INR",
    password: "",
    confirmPassword: "",
  });
  const [touched, setTouched] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmRef = useRef(null);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setServerError("");
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    if (!values[name]) return;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const errors = validateRegister(values);
    if (errors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: errors[name] }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError("");
    const errors = validateRegister(values);
    setFieldErrors(errors);
    setTouched({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
    });

    if (Object.keys(errors).length > 0) {
      if (errors.name) nameRef.current?.focus();
      else if (errors.email) emailRef.current?.focus();
      else if (errors.password) passwordRef.current?.focus();
      else if (errors.confirmPassword) confirmRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        currency: values.currency,
        password: values.password,
      });
      navigate("/", { replace: true });
    } catch (error) {
      setServerError(
        error.message || "Unable to create account. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="card auth-card" aria-labelledby="register-heading">
        <header className="auth-card__header">
          <BrandMark />
          <h1 id="register-heading" className="page-title">
            Create your account
          </h1>
          <p className="page-subtitle">
            Start tracking spending, monthly budgets, and savings trends.
          </p>
        </header>

        {serverError && (
          <div className="form-alert" role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="register-name" className="field__label">
              Full name <span className="field__required" aria-hidden="true">*</span>
            </label>
            <input
              ref={nameRef}
              id="register-name"
              name="name"
              type="text"
              className="field__input"
              autoComplete="name"
              enterKeyHint="next"
              required
              minLength={2}
              value={values.name}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(touched.name && fieldErrors.name)}
              aria-describedby={
                touched.name && fieldErrors.name ? "register-name-err" : undefined
              }
            />
            {touched.name && fieldErrors.name && (
              <span id="register-name-err" className="field__error">
                {fieldErrors.name}
              </span>
            )}
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="register-email" className="field__label">
                Email address <span className="field__required" aria-hidden="true">*</span>
              </label>
              <input
                ref={emailRef}
                id="register-email"
                name="email"
                type="email"
                className="field__input"
                autoComplete="username"
                spellCheck={false}
                enterKeyHint="next"
                required
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(touched.email && fieldErrors.email)}
                aria-describedby={
                  touched.email && fieldErrors.email
                    ? "register-email-err"
                    : undefined
                }
              />
              {touched.email && fieldErrors.email && (
                <span id="register-email-err" className="field__error">
                  {fieldErrors.email}
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="register-currency" className="field__label">
                Currency
              </label>
              <select
                id="register-currency"
                name="currency"
                className="field__select"
                value={values.currency}
                onChange={handleChange}
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="register-password" className="field__label">
              Password <span className="field__required" aria-hidden="true">*</span>
            </label>
            <div className="password-wrap">
              <input
                ref={passwordRef}
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                className="field__input"
                autoComplete="new-password"
                enterKeyHint="next"
                required
                minLength={6}
                value={values.password}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(touched.password && fieldErrors.password)}
                aria-describedby={
                  touched.password && fieldErrors.password
                    ? "register-password-err"
                    : "register-password-hint"
                }
              />
              <button
                type="button"
                className="password-toggle"
                aria-pressed={showPassword}
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? (
                  <EyeOff size={18} aria-hidden="true" />
                ) : (
                  <Eye size={18} aria-hidden="true" />
                )}
              </button>
            </div>
            <span id="register-password-hint" className="field__hint">
              Minimum 6 characters.
            </span>
            {touched.password && fieldErrors.password && (
              <span id="register-password-err" className="field__error">
                {fieldErrors.password}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="register-confirm" className="field__label">
              Confirm password <span className="field__required" aria-hidden="true">*</span>
            </label>
            <input
              ref={confirmRef}
              id="register-confirm"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              className="field__input"
              autoComplete="new-password"
              enterKeyHint="done"
              required
              value={values.confirmPassword}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(
                touched.confirmPassword && fieldErrors.confirmPassword
              )}
              aria-describedby={
                touched.confirmPassword && fieldErrors.confirmPassword
                  ? "register-confirm-err"
                  : undefined
              }
            />
            {touched.confirmPassword && fieldErrors.confirmPassword && (
              <span id="register-confirm-err" className="field__error">
                {fieldErrors.confirmPassword}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="btn btn--primary btn--full"
            disabled={submitting}
          >
            <UserPlus size={18} aria-hidden="true" />
            <span>{submitting ? "Creating account..." : "Create account"}</span>
          </button>
        </form>

        <p className="auth-card__footer">
          Already have an account?{" "}
          <Link to="/login" className="auth-link">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
