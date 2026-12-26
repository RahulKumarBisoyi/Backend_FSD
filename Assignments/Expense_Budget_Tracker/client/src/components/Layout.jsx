import { useEffect, useId, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { LogOut, X } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import Navbar from "./Navbar";
import Sidebar, { BrandMark, NavMenuList } from "./Sidebar";
import "../styles/navigation.css";

const ROUTE_TITLES = {
  "/": "Dashboard — LedgerFlow",
  "/transactions": "Transactions — LedgerFlow",
  "/budgets": "Budgets — LedgerFlow",
  "/analytics": "Analytics — LedgerFlow",
  "/profile": "Profile — LedgerFlow",
};

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const drawerId = useId();
  const dialogRef = useRef(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    document.title = ROUTE_TITLES[location.pathname] || "LedgerFlow";
  }, [location.pathname]);

  const openDrawer = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) return;
    dialog.close();
    setIsDrawerOpen(false);
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    const handleClose = () => setIsDrawerOpen(false);
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, []);

  const handleBackdropClick = (event) => {
    if (event.target === dialogRef.current) {
      closeDrawer();
    }
  };

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar
        user={user}
        drawerId={drawerId}
        isDrawerOpen={isDrawerOpen}
        onOpenDrawer={openDrawer}
        onLogout={logout}
      />

      <Sidebar user={user} onLogout={logout} />

      <main id="main-content" className="app-shell__main" tabIndex={-1}>
        <Outlet />
      </main>

      <dialog
        ref={dialogRef}
        id={drawerId}
        className="mobile-drawer"
        aria-label="Mobile navigation"
        onClick={handleBackdropClick}
      >
        <div className="mobile-drawer__panel">
          <div className="mobile-drawer__header">
            <BrandMark />
            <button
              type="button"
              className="btn btn--icon"
              aria-label="Close navigation menu"
              autoFocus
              onClick={closeDrawer}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile primary">
            <NavMenuList onNavigate={closeDrawer} />
          </nav>

          <div className="sidebar__footer">
            <div className="sidebar__user">
              <span className="sidebar__user-name">
                {user?.name || "Account"}
              </span>
              <span className="sidebar__user-meta">
                {user?.currency || "INR"} · {user?.email || ""}
              </span>
            </div>
            <button
              type="button"
              className="btn sidebar__logout"
              onClick={() => {
                closeDrawer();
                logout();
              }}
            >
              <LogOut size={16} aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
