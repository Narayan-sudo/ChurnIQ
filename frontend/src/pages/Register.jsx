
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
    LockKeyhole,
    Mail,
    Activity,
    Building2,
    User,
    CheckCircle
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Register() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        companyName: "",
        companyEmail: "",
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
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

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (formData.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        setLoading(true);

        try {
            const {
                confirmPassword,
                ...registrationData
            } = formData;

            const response = await api.post(
                "/auth/register",
                registrationData
            );

            const token = response.data.token;

            if (!token) {
                throw new Error(
                    "Registration succeeded but no authentication token was returned."
                );
            }

            await login(token);

            navigate("/", { replace: true });

        } catch (error) {
            setError(
                error.response?.data?.message ||
                error.message ||
                "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const inputClass =
        "w-full border border-gray-300 dark:border-gray-600 rounded-lg pl-10 pr-4 py-3 bg-transparent text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-blue-500";

    const labelClass =
        "block text-sm font-medium text-gray-800 dark:text-gray-200 mb-2";

    const iconClass =
        "absolute left-3 top-1/2 -translate-y-1/2 text-gray-400";

    return (
        <div className="min-h-screen flex items-center justify-center p-6 app-container">

            <div className="w-full max-w-lg">

                {/* Branding */}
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

                {/* Registration Card */}
                <div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700 rounded-2xl p-8 shadow-lg">

                    <h2 className="text-2xl font-semibold mb-2">
                        Create your company account
                    </h2>

                    <p className="text-gray-500 mb-6">
                        Register your company and set up your administrator account.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* Company Information */}
                        <div>
                            <h3 className="text-sm font-semibold text-blue-600 mb-4">
                                COMPANY INFORMATION
                            </h3>

                            <div className="space-y-4">

                                <div>
                                    <label
                                        htmlFor="companyName"
                                        className={labelClass}
                                    >
                                        Company name
                                    </label>

                                    <div className="relative">
                                        <Building2 size={18} className={iconClass} />

                                        <input
                                            id="companyName"
                                            type="text"
                                            name="companyName"
                                            value={formData.companyName}
                                            onChange={handleChange}
                                            placeholder="Enter company name"
                                            required
                                            maxLength={100}
                                            autoComplete="organization"
                                            className={inputClass}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="companyEmail"
                                        className={labelClass}
                                    >
                                        Company email
                                    </label>

                                    <div className="relative">
                                        <Mail size={18} className={iconClass} />

                                        <input
                                            id="companyEmail"
                                            type="email"
                                            name="companyEmail"
                                            value={formData.companyEmail}
                                            onChange={handleChange}
                                            placeholder="company@example.com"
                                            required
                                            autoComplete="email"
                                            className={inputClass}
                                        />
                                    </div>
                                </div>

                            </div>
                        </div>

                        {/* Administrator Information */}
                        <div className="pt-2">
                            <h3 className="text-sm font-semibold text-blue-600 mb-4">
                                ADMINISTRATOR INFORMATION
                            </h3>

                            <div className="space-y-4">

                                <div>
                                    <label
                                        htmlFor="name"
                                        className={labelClass}
                                    >
                                        Full name
                                    </label>

                                    <div className="relative">
                                        <User size={18} className={iconClass} />

                                        <input
                                            id="name"
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            placeholder="Enter your full name"
                                            required
                                            maxLength={100}
                                            autoComplete="name"
                                            className={inputClass}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="email"
                                        className={labelClass}
                                    >
                                        Administrator email
                                    </label>

                                    <div className="relative">
                                        <Mail size={18} className={iconClass} />

                                        <input
                                            id="email"
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            placeholder="admin@example.com"
                                            required
                                            autoComplete="username"
                                            className={inputClass}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="password"
                                        className={labelClass}
                                    >
                                        Password
                                    </label>

                                    <div className="relative">
                                        <LockKeyhole size={18} className={iconClass} />

                                        <input
                                            id="password"
                                            type="password"
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            placeholder="Minimum 8 characters"
                                            required
                                            minLength={8}
                                            autoComplete="new-password"
                                            className={inputClass}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="confirmPassword"
                                        className={labelClass}
                                    >
                                        Confirm password
                                    </label>

                                    <div className="relative">
                                        <CheckCircle size={18} className={iconClass} />

                                        <input
                                            id="confirmPassword"
                                            type="password"
                                            name="confirmPassword"
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                            placeholder="Re-enter your password"
                                            required
                                            autoComplete="new-password"
                                            className={inputClass}
                                        />
                                    </div>
                                </div>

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
                            {loading
                                ? "Creating account..."
                                : "Create company account"}
                        </button>

                    </form>

                    <p className="text-center text-sm text-gray-500 mt-6">
                        Already registered?{" "}
                        <Link
                            to="/login"
                            className="text-blue-600 hover:text-blue-700 font-medium"
                        >
                            Sign in
                        </Link>
                    </p>

                </div>

                <p className="text-center text-sm text-gray-500 mt-6">
                    Secure company access powered by ChurnIQ.
                </p>

            </div>
        </div>
    );
}

export default Register;
