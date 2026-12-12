
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
    LayoutDashboard,
    Users,
    UserPlus,
    BrainCircuit,
    ChartNoAxesCombined,
    Settings,
    LogOut,
    Activity,
    Upload
} from "lucide-react";

function Sidebar() {
    const navigate = useNavigate();
    const { logout } = useAuth();

    const navItems = [
        {
            name: "Dashboard",
            path: "/",
            icon: LayoutDashboard
        },
        {
            name: "Bulk Upload",
            path: "/bulk-upload",
            icon: Upload
        },
        {
            name: "Customers",
            path: "/customers",
            icon: Users
        },
        {
            name: "Add Customer",
            path: "/customers/new",
            icon: UserPlus
        },
        {
            name: "Predictions",
            path: "/predictions",
            icon: BrainCircuit
        },
        {
            name: "Analytics",
            path: "/analytics",
            icon: ChartNoAxesCombined
        }
    ];

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <aside className="flex h-screen w-64 shrink-0 flex-col border-r app-border app-surface transition-colors duration-200 overflow-y-auto">

            {/* Brand */}
            <div className="flex items-center gap-3 border-b app-border px-6 py-6">
                <div className="rounded-xl bg-blue-600 p-2 text-white">
                    <Activity size={24} />
                </div>

                <div>
                    <h1 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>
                        ChurnIQ
                    </h1>

                    <p className="text-xs app-muted">
                        Customer Intelligence
                    </p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-2 px-4 py-6">

                <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider app-muted">
                    Main Menu
                </p>

                {navItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            end={item.path === "/"}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                                    isActive
                                        ? "bg-blue-600 text-white shadow-sm"
                                        : "app-muted hover:bg-slate-100 dark:hover:bg-slate-700"
                                }`
                            }
                        >
                            <Icon size={19} />
                            {item.name}
                        </NavLink>
                    );
                })}
            </nav>

            {/* Bottom Menu */}
            <div className="space-y-2 border-t app-border px-4 py-5">

                <button
                    type="button"
                    className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium app-muted transition hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                    <Settings size={19} />
                    Settings
                </button>

                <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-red-500 transition hover:bg-red-50 dark:hover:bg-red-950"
                >
                    <LogOut size={19} />
                    Logout
                </button>
            </div>

        </aside>
    );
}

export default Sidebar;
