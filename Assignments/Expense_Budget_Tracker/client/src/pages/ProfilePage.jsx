import { useAuth } from "../hooks/useAuth";

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <section className="page-container" aria-labelledby="profile-heading">
      <header className="page-header">
        <div>
          <h1 id="profile-heading" className="page-title">
            Profile &amp; Preferences
          </h1>
          <p className="page-subtitle">
            Manage your account details and preferred currency.
          </p>
        </div>
      </header>
      <div className="card">
        <p>
          Signed in as <strong>{user?.name || "User"}</strong> (
          {user?.email || "—"}) · Currency: {user?.currency || "INR"}
        </p>
      </div>
    </section>
  );
}
