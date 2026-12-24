export default function BudgetsPage() {
  return (
    <section className="page-container" aria-labelledby="budgets-heading">
      <header className="page-header">
        <div>
          <h1 id="budgets-heading" className="page-title">
            Budgets
          </h1>
          <p className="page-subtitle">
            Track monthly category limits and spending alerts.
          </p>
        </div>
      </header>
      <div className="card">
        <p>Monthly budget limits and progress trackers will appear here.</p>
      </div>
    </section>
  );
}
