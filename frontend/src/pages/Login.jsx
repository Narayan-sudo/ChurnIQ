
import { useState } from "react";
import { LockKeyhole, Mail, Activity } from "lucide-react";

import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const response = await api.post("/auth/login", formData);

            const token = response.data.token;

            if (!token) {
                throw new Error("Login response did not contain a token.");
            }

            // Store token and verify the session through AuthContext.
            await login(token);

            navigate("/", { replace: true });

        } catch (error) {
            setError(
                error.response?.data?.message ||
                error.message ||
                "Unable to log in. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6 app-container">

            <div className="w-full max-w-md">

                <div className="text-center mb-8">
                    <div className="flex justify-center mb-4">
                        <div className="p-3 rounded-xl bg-blue-600 text-white">
                            <Activity size={30} />
                        </div>
                    </div>

                    <h1 className="text-3xl font-bold">
                        ChurnIQ
                    </h1>

                    <p className="mt-2 text-gray-500">
                        Customer Intelligence Platform
                    </p>
                </div>

                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-8 shadow-lg">

                    <h2 className="text-2xl font-semibold mb-2">
                        Welcome back
                    </h2>

                    <p className="text-gray-500 mb-6">
                        Sign in to access your company dashboard.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-5">

                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Email address
                            </label>

                            <div className="relative">
                                <Mail
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="Enter your email"
                                    required
                                    autoComplete="username"
                                    className="w-full border border-gray-300 dark:border-gray-600 rounded-lg pl-10 pr-4 py-3 bg-transparent outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Password
                            </label>

                            <div className="relative">
                                <LockKeyhole
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Enter your password"
                                    required
                                    autoComplete="current-password"
                                    className="w-full border border-gray-300 dark:border-gray-600 rounded-lg pl-10 pr-4 py-3 bg-transparent outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 rounded-lg bg-red-100 text-red-700 text-sm">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium py-3 rounded-lg transition-colors"
                        >
                            {loading ? "Signing in..." : "Sign in"}
                        </button>

                    </form>
                </div>

                <div className="text-center text-sm text-gray-500 mt-6 space-y-3">
    <p>
        Don't have a company account?{" "}
        <Link
            to="/register"
            className="text-blue-600 hover:text-blue-700 font-medium"
        >
            Register your company
        </Link>
    </p>

    <p>
        Secure company access powered by ChurnIQ.
    </p>
</div>

            </div>
        </div>
    );
}

export default Login;
