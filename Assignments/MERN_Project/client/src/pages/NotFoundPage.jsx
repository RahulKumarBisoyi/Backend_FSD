import { Link } from "react-router-dom";
import { Compass } from "lucide-react";

export default function NotFoundPage() {
  return (
    <main className="auth-page">
      <section className="card auth-card empty-state" aria-labelledby="not-found-title">
        <span className="empty-state__icon" aria-hidden="true">
          <Compass size={26} />
        </span>
        <h1 id="not-found-title" className="page-title">
          404 — Page Not Found
        </h1>
        <p className="empty-state__desc">
          The page you are looking for does not exist or may have moved.
        </p>
        <div className="form-actions" style={{ justifyContent: "center" }}>
          <Link to="/" className="btn btn--primary">
            Back to Dashboard
          </Link>
          <Link to="/transactions" className="btn">
            View Transactions
          </Link>
        </div>
      </section>
    </main>
  );
}
