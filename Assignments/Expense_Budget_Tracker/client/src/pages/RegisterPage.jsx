import { Link } from "react-router-dom";

export default function RegisterPage() {
  return (
    <main className="page-container" style={{ maxWidth: "28rem", paddingBlock: "3rem" }}>
      <div className="card">
        <h1 className="page-title">Create your account</h1>
        <p className="page-subtitle">
          Registration form will be completed in the next milestone.
        </p>
        <p style={{ marginBlockStart: "1rem" }}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </main>
  );
}
