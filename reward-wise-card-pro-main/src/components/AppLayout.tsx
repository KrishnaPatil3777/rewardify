import { ReactNode, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/useAuth";
import { Menu, X } from "lucide-react";

const navItems = [
  { label: "Dashboard", path: "/dashboard" },
  { label: "Cards", path: "/cards" },
  { label: "Transactions", path: "/transactions" },
  { label: "Expenses", path: "/expenses" },
  { label: "Budget", path: "/budget" },
  { label: "Analytics", path: "/analytics" },
  { label: "Profile", path: "/profile" },
];

export const AppLayout = ({ children, rightPanel }: { children: ReactNode; rightPanel?: ReactNode }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background flex flex-col lg:flex-row">
      {/* Mobile header */}
      <div className="lg:hidden flex items-center justify-between border-b border-border px-4 py-3 bg-card">
        <span className="font-semibold text-foreground">Rewardify</span>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-foreground">
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile nav */}
      {mobileMenuOpen && (
        <nav className="lg:hidden bg-card border-b border-border px-4 pb-3">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`block py-2 text-sm font-medium transition-colors ${
                location.pathname === item.path
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <button
            onClick={() => { logout(); navigate("/"); }}
            className="block py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            Logout
          </button>
        </nav>
      )}

      {/* Desktop left nav */}
      <aside className="hidden lg:flex flex-col w-52 min-h-screen border-r border-border bg-card p-6 sticky top-0">
        <Link to="/dashboard" className="font-bold text-foreground text-lg mb-8">
          Rewardify
        </Link>
        <nav className="flex flex-col gap-1 flex-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                location.pathname === item.path
                  ? "text-primary bg-primary/5"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <button
          onClick={() => { logout(); navigate("/"); }}
          className="py-2 px-3 text-sm font-medium text-muted-foreground hover:text-foreground text-left"
        >
          Logout
        </button>
      </aside>

      {/* Center content */}
      <main className="flex-1 min-h-screen overflow-y-auto p-4 lg:p-8">
        {children}
      </main>

      {/* Right panel */}
      {rightPanel && (
        <aside className="hidden xl:block w-80 min-h-screen border-l border-border bg-card p-6 sticky top-0 overflow-y-auto">
          {rightPanel}
        </aside>
      )}
    </div>
  );
};
