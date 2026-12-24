import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="page-container" style={{ maxWidth: "32rem", paddingBlock: "3rem" }}>
      <div className="card">
        <h1 className="page-title">404 — Page Not Found</h1>
        <p className="page-subtitle">
          The page you requested does not exist.
        </p>
        <div style={{ marginBlockStart: "1rem" }}>
          <Link to="/" className="btn btn--primary">
            Go to Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
