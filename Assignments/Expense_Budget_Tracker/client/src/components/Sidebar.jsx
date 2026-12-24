import { NavLink } from "react-router-dom";
import { LogOut, Wallet } from "lucide-react";
import { NAV_ITEMS } from "./navItems";

export function BrandMark() {
  return (
    <div className="brand-mark">
      <span className="brand-mark__icon" aria-hidden="true">
        <Wallet size={20} />
      </span>
      <span className="brand-mark__text">LedgerFlow</span>
    </div>
  );
}

export function NavMenuList({ onNavigate }) {
  return (
    <ul className="nav-list">
      {NAV_ITEMS.map((item) => {
        const NavIcon = item.icon;
        return (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                isActive ? "nav-link nav-link--active" : "nav-link"
              }
            >
              <NavIcon size={18} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          </li>
        );
      })}
    </ul>
  );
}

export default function Sidebar({ user, onLogout }) {
  return (
    <aside className="app-shell__sidebar" aria-label="Sidebar navigation">
      <div className="sidebar__top">
        <BrandMark />
        <nav aria-label="Primary">
          <NavMenuList />
        </nav>
      </div>

      <div className="sidebar__footer">
        <div className="sidebar__user">
          <span className="sidebar__user-name">{user?.name || "Account"}</span>
          <span className="sidebar__user-meta">
            {user?.currency || "INR"} · {user?.email || ""}
          </span>
        </div>
        <button
          type="button"
          className="btn sidebar__logout"
          onClick={onLogout}
        >
          <LogOut size={16} aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}
