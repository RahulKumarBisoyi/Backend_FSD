import { Link } from "react-router-dom";

export default function DashboardPage() {
  return (
    <section className="page-container" aria-labelledby="dashboard-heading">
      <header className="page-header">
        <div>
          <h1 id="dashboard-heading" className="page-title">
            Dashboard
          </h1>
          <p className="page-subtitle">
            Overview of your income, expenses, and monthly budgets.
          </p>
        </div>
        <Link to="/transactions" className="btn btn--primary">
          View Transactions
        </Link>
      </header>
      <div className="card">
        <p>Dashboard summary cards and analytics will appear here.</p>
      </div>
    </section>
  );
}
