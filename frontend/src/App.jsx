
import { useEffect, useState } from "react";

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";

import Analytics from "./pages/Analytics";
import Predictions from "./pages/Predictions";
import AddCustomer from "./pages/AddCustomer";
import BulkUpload from "./pages/BulkUpload";
import CustomerDetails from "./pages/CustomerDetails";
import Dashboard from "./pages/Dashboard";
import Customers from "./pages/Customers";
import Login from "./pages/Login";
import Register from "./pages/Register";

// Protect routes using the verified user session.
function ProtectedRoute({ children }) {
    const { user, loading, authError, validateSession } = useAuth();

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <p>Verifying your session...</p>
            </div>
        );
    }

    if (authError) {
        return (
            <div className="flex h-screen flex-col items-center justify-center gap-4">
                <p>{authError}</p>

                <button
                    onClick={validateSession}
                    className="rounded-lg bg-blue-600 px-5 py-2 text-white"
                >
                    Retry
                </button>
            </div>
        );
    }

    return user ? children : <Navigate to="/login" replace />;
}

// Prevent authenticated users from accessing public pages.
function PublicRoute({ children }) {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <p>Verifying your session...</p>
            </div>
        );
    }

    return user ? <Navigate to="/" replace /> : children;
}

function App() {
    const [theme, setTheme] = useState(() => {
        return localStorage.getItem("churniq-theme") || "light";
    });

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("churniq-theme", theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme((currentTheme) =>
            currentTheme === "light" ? "dark" : "light"
        );
    };

    return (
        <BrowserRouter>
            <Routes>

                {/* Login */}
                <Route
                    path="/login"
                    element={
                        <PublicRoute>
                            <Login />
                        </PublicRoute>
                    }
                />

                {/* Company Registration */}
                <Route
                    path="/register"
                    element={
                        <PublicRoute>
                            <Register />
                        </PublicRoute>
                    }
                />

                {/* Protected Application */}
                <Route
                    path="/*"
                    element={
                        <ProtectedRoute>
                            <div className="flex h-screen overflow-hidden app-container">

                                <div className="h-screen shrink-0">
                                    <Sidebar />
                                </div>

                                <div className="flex-1 min-w-0 flex flex-col h-screen overflow-hidden">

                                    <div className="shrink-0 z-20">
                                        <Topbar
                                            theme={theme}
                                            toggleTheme={toggleTheme}
                                        />
                                    </div>

                                    <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-8 app-main">

                                        <Routes>
                                            <Route path="/" element={<Dashboard />} />

                                            <Route path="/customers" element={<Customers />} />

                                            <Route path="/customers/new" element={<AddCustomer />} />

                                            <Route path="/customers/:id" element={<CustomerDetails />} />

                                            <Route path="/predictions" element={<Predictions />} />

                                            <Route path="/analytics" element={<Analytics />} />

                                            <Route path="/bulk-upload" element={<BulkUpload />} />

                                            <Route path="*" element={<Navigate to="/" replace />} />
                                        </Routes>

                                    </main>
                                </div>
                            </div>
                        </ProtectedRoute>
                    }
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;
