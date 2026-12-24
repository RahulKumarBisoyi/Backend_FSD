import { Link } from "react-router-dom";

export default function LoginPage() {
  return (
    <main className="page-container" style={{ maxWidth: "28rem", paddingBlock: "3rem" }}>
      <div className="card">
        <h1 className="page-title">Sign in to LedgerFlow</h1>
        <p className="page-subtitle">
          Authentication form will be completed in the next milestone.
        </p>
        <p style={{ marginBlockStart: "1rem" }}>
          New here? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </main>
  );
}
