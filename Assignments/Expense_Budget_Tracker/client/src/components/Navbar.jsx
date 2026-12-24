import { Menu, LogOut } from "lucide-react";
import { BrandMark } from "./Sidebar";

export default function Navbar({
  user,
  drawerId,
  isDrawerOpen,
  onOpenDrawer,
  onLogout,
}) {
  return (
    <header className="app-shell__header">
      <div className="navbar__left">
        <button
          type="button"
          className="btn btn--icon navbar__menu-btn"
          aria-label="Open navigation menu"
          aria-controls={drawerId}
          aria-expanded={isDrawerOpen}
          onClick={onOpenDrawer}
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <div className="navbar__brand-mobile">
          <BrandMark />
        </div>
      </div>

      <div className="navbar__right">
        <span className="currency-pill" title="Preferred currency">
          {user?.currency || "INR"}
        </span>
        <span className="navbar__username">{user?.name || "User"}</span>
        <button
          type="button"
          className="btn btn--ghost navbar__logout-btn"
          onClick={onLogout}
        >
          <LogOut size={16} aria-hidden="true" />
          <span className="navbar__logout-label">Sign out</span>
        </button>
      </div>
    </header>
  );
}
