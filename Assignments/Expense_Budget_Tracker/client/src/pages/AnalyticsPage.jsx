export default function AnalyticsPage() {
  return (
    <section className="page-container" aria-labelledby="analytics-heading">
      <header className="page-header">
        <div>
          <h1 id="analytics-heading" className="page-title">
            Analytics
          </h1>
          <p className="page-subtitle">
            Visualize spending breakdown and monthly income vs. expense trends.
          </p>
        </div>
      </header>
      <div className="card">
        <p>Category donut and monthly trend charts will appear here.</p>
      </div>
    </section>
  );
}
