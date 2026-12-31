import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, LogIn } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { BrandMark } from "../components/Sidebar";

const EMAIL_RE = /^\S+@\S+\.\S+$/;

function validateLogin(values) {
  const errors = {};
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
  return errors;
}

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = location.state?.from?.pathname || "/";

  const [values, setValues] = useState({ email: "", password: "" });
  const [touched, setTouched] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const emailRef = useRef(null);
  const passwordRef = useRef(null);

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
    const errors = validateLogin(values);
    if (errors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: errors[name] }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError("");
    const errors = validateLogin(values);
    setFieldErrors(errors);
    setTouched({ email: true, password: true });

    if (Object.keys(errors).length > 0) {
      if (errors.email) emailRef.current?.focus();
      else if (errors.password) passwordRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await login({
        email: values.email.trim(),
        password: values.password,
      });
      navigate(fromPath, { replace: true });
    } catch (error) {
      setServerError(error.message || "Unable to sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAccount = () => {
    setValues({ email: "demo@expensetracker.dev", password: "Demo@1234" });
    setFieldErrors({});
    setServerError("");
  };

  return (
    <main className="auth-page">
      <section className="card auth-card" aria-labelledby="login-heading">
        <header className="auth-card__header">
          <BrandMark />
          <h1 id="login-heading" className="page-title">
            Welcome back
          </h1>
          <p className="page-subtitle">
            Sign in to track your expenses, budgets, and analytics.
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
            <label htmlFor="login-email" className="field__label">
              Email address <span className="field__required" aria-hidden="true">*</span>
            </label>
            <input
              ref={emailRef}
              id="login-email"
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
                touched.email && fieldErrors.email ? "login-email-err" : undefined
              }
            />
            {touched.email && fieldErrors.email && (
              <span id="login-email-err" className="field__error">
                {fieldErrors.email}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="login-password" className="field__label">
              Password <span className="field__required" aria-hidden="true">*</span>
            </label>
            <div className="password-wrap">
              <input
                ref={passwordRef}
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                className="field__input"
                autoComplete="current-password"
                enterKeyHint="done"
                required
                minLength={6}
                value={values.password}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(touched.password && fieldErrors.password)}
                aria-describedby={
                  touched.password && fieldErrors.password
                    ? "login-password-err"
                    : undefined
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
            {touched.password && fieldErrors.password && (
              <span id="login-password-err" className="field__error">
                {fieldErrors.password}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="btn btn--primary btn--full"
            disabled={submitting}
          >
            <LogIn size={18} aria-hidden="true" />
            <span>{submitting ? "Signing in..." : "Sign in"}</span>
          </button>

          <button
            type="button"
            className="btn btn--full"
            onClick={fillDemoAccount}
          >
            Use Demo Credentials
          </button>
        </form>

        <p className="auth-card__footer">
          New to LedgerFlow?{" "}
          <Link to="/register" className="auth-link">
            Create an account
          </Link>
        </p>
      </section>
    </main>
  );
}
