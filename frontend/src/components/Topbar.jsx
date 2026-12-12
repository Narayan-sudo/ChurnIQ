
import {
  Bell,
  Search,
  UserCircle,
  Sun,
  Moon
} from "lucide-react";

const Topbar = ({ theme, toggleTheme }) => {
  const isDark = theme === "dark";

  return (
    <header className="h-20 flex items-center justify-between px-8 border-b app-surface app-border">

      {/* Page title */}
      <div>
        <h2 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
          Dashboard
        </h2>
        <p className="text-sm app-muted">
          Welcome to your customer intelligence workspace.
        </p>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-6">

        {/* Search */}
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 app-muted"
          />

          <input
            type="text"
            placeholder="Search..."
            className="pl-10 pr-4 py-2 w-64 rounded-lg border app-border app-surface text-sm outline-none focus:ring-2 focus:ring-blue-500"
            style={{ color: "var(--text-primary)" }}
          />
        </div>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          type="button"
          title={isDark ? "Switch to light mode" : "Switch to dark mode"}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          className="p-2 rounded-lg border app-border app-muted hover:text-blue-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Notifications */}
        <button className="relative app-muted hover:text-blue-500">
          <Bell size={21} />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        {/* Administrator profile */}
        <div className="flex items-center gap-2">
          <UserCircle size={32} className="app-muted" />

          <div>
            <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
              Administrator
            </p>
            <p className="text-xs app-muted">
              Workspace Admin
            </p>
          </div>
        </div>

      </div>
    </header>
  );
};

export default Topbar;
