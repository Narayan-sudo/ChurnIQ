
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Search,
    BrainCircuit,
    TrendingUp,
    Users,
    ShieldCheck,
    ChevronLeft,
    ChevronRight,
    RefreshCw,
    AlertCircle
} from "lucide-react";

import api from "../services/api";

function Predictions() {
    const navigate = useNavigate();

    const [predictions, setPredictions] = useState([]);
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalPredictions: 0
    });

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("All");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchPredictions = async (page = 1) => {
        try {
            setLoading(true);
            setError("");

            const params = {
                page,
                limit: 10
            };

            if (search.trim()) {
                params.search = search.trim();
            }

            if (status !== "All") {
                params.status = status;
            }

            const response = await api.get("/predictions", { params });

            setPredictions(response.data.predictions || []);
            setPagination(response.data.pagination || {
                currentPage: 1,
                totalPages: 1,
                totalPredictions: 0
            });

        } catch (err) {
            console.error("Predictions fetch error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load predictions. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPredictions(1);
    }, [search, status]);

    const handlePageChange = (newPage) => {
        if (
            newPage >= 1 &&
            newPage <= pagination.totalPages
        ) {
            fetchPredictions(newPage);
        }
    };

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const formatProbability = (probability) => {
        if (typeof probability !== "number") return "N/A";

        return `${(probability * 100).toFixed(2)}%`;
    };

    const churnCount = predictions.filter(
        (item) => item.status === "Churn"
    ).length;

    const retainedCount = predictions.filter(
        (item) => item.status === "Retained"
    ).length;

    const churnRate = predictions.length > 0
        ? ((churnCount / predictions.length) * 100).toFixed(1)
        : "0.0";

    return (
        <div className="space-y-8">

            {/* PAGE HEADER */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>
                    <h1
                        className="text-3xl font-bold"
                        style={{ color: "var(--text-primary)" }}
                    >
                        Predictions
                    </h1>

                    <p className="mt-2 app-muted">
                        Monitor and manage customer churn predictions.
                    </p>
                </div>

                <button
                    onClick={() => fetchPredictions(pagination.currentPage)}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 rounded-lg border app-border app-surface px-4 py-2.5 text-sm font-medium transition hover:opacity-80 disabled:opacity-50"
                    style={{ color: "var(--text-primary)" }}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>

            </div>

            {/* SUMMARY CARDS */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                <SummaryCard
                    title="Total Predictions"
                    value={pagination.totalPredictions}
                    icon={BrainCircuit}
                    color="blue"
                />

                <SummaryCard
                    title="Churn in Current Page"
                    value={churnCount}
                    icon={TrendingUp}
                    color="red"
                />

                <SummaryCard
                    title="Retained in Current Page"
                    value={retainedCount}
                    icon={ShieldCheck}
                    color="green"
                />

                <SummaryCard
                    title="Page Churn Rate"
                    value={`${churnRate}%`}
                    icon={Users}
                    color="purple"
                />

            </div>

            {/* PREDICTION TABLE SECTION */}
            <div className="app-surface app-border overflow-hidden rounded-xl border shadow-sm">

                {/* SEARCH AND FILTER */}
                <div className="flex flex-col gap-4 border-b app-border p-5 lg:flex-row lg:items-center lg:justify-between">

                    <div>
                        <h2
                            className="text-lg font-semibold"
                            style={{ color: "var(--text-primary)" }}
                        >
                            Prediction History
                        </h2>

                        <p className="mt-1 text-sm app-muted">
                            View predictions generated by your ML model.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">

                        <div className="relative">
                            <Search
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 app-muted"
                            />

                            <input
                                type="text"
                                placeholder="Search customer..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full rounded-lg border app-border py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 sm:w-64"
                                style={{
                                    background: "var(--surface)",
                                    color: "var(--text-primary)"
                                }}
                            />
                        </div>

                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="rounded-lg border app-border px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                            style={{
                                background: "var(--surface)",
                                color: "var(--text-primary)"
                            }}
                        >
                            <option value="All">All Statuses</option>
                            <option value="Churn">Churn</option>
                            <option value="Retained">Retained</option>
                        </select>

                    </div>

                </div>

                {/* ERROR MESSAGE */}
                {error && (
                    <div className="m-5 flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                {/* TABLE */}
                <div className="overflow-x-auto">

                    <table className="w-full min-w-[900px] text-left">

                        <thead className="border-b app-border">
                            <tr className="text-xs uppercase tracking-wider app-muted">
                                <th className="px-6 py-4 font-semibold">
                                    Customer
                                </th>

                                <th className="px-6 py-4 font-semibold">
                                    Customer ID
                                </th>

                                <th className="px-6 py-4 font-semibold">
                                    Prediction
                                </th>

                                <th className="px-6 py-4 font-semibold">
                                    Churn Probability
                                </th>

                                <th className="px-6 py-4 font-semibold">
                                    Model Version
                                </th>

                                <th className="px-6 py-4 font-semibold">
                                    Predicted At
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y app-border">

                            {loading ? (
                                <tr>
                                    <td
                                        colSpan="6"
                                        className="px-6 py-12 text-center app-muted"
                                    >
                                        Loading predictions...
                                    </td>
                                </tr>
                            ) : predictions.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="6"
                                        className="px-6 py-12 text-center app-muted"
                                    >
                                        No predictions found.
                                    </td>
                                </tr>
                            ) : (
                                predictions.map((item) => (

                                    <tr
                                        key={item._id}
                                        onClick={() => {
                                            if (item.customer?._id) {
                                                navigate(
                                                    `/customers/${item.customer._id}`
                                                );
                                            }
                                        }}
                                        className="cursor-pointer transition hover:bg-slate-50 dark:hover:bg-slate-800"
                                    >

                                        <td className="px-6 py-4">
                                            <p
                                                className="font-medium"
                                                style={{
                                                    color: "var(--text-primary)"
                                                }}
                                            >
                                                {item.customer?.customerName || "Unknown"}
                                            </p>
                                        </td>

                                        <td className="px-6 py-4 text-sm app-muted">
                                            {item.customer?.customerRef || "N/A"}
                                        </td>

                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                                    item.status === "Churn"
                                                        ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                                                        : "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
                                                }`}
                                            >
                                                {item.status}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">

                                                <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                                                    <div
                                                        className={`h-full rounded-full ${
                                                            item.status === "Churn"
                                                                ? "bg-red-500"
                                                                : "bg-green-500"
                                                        }`}
                                                        style={{
                                                            width: `${Math.min(
                                                                100,
                                                                Math.max(
                                                                    0,
                                                                    (item.churnProbability || 0) * 100
                                                                )
                                                            )}%`
                                                        }}
                                                    />
                                                </div>

                                                <span
                                                    className="text-sm font-medium"
                                                    style={{
                                                        color: "var(--text-primary)"
                                                    }}
                                                >
                                                    {formatProbability(item.churnProbability)}
                                                </span>

                                            </div>
                                        </td>

                                        <td className="px-6 py-4 text-sm app-muted">
                                            {item.modelVersion || "N/A"}
                                        </td>

                                        <td className="px-6 py-4 text-sm app-muted">
                                            {formatDate(item.predictedAt)}
                                        </td>

                                    </tr>

                                ))
                            )}

                        </tbody>

                    </table>

                </div>

                {/* PAGINATION */}
                <div className="flex flex-col gap-4 border-t app-border px-6 py-4 sm:flex-row sm:items-center sm:justify-between">

                    <p className="text-sm app-muted">
                        Showing {predictions.length} of{" "}
                        {pagination.totalPredictions} predictions
                    </p>

                    <div className="flex items-center gap-3">

                        <button
                            onClick={() => handlePageChange(
                                pagination.currentPage - 1
                            )}
                            disabled={
                                loading ||
                                pagination.currentPage <= 1
                            }
                            className="rounded-lg border app-border p-2 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-slate-700"
                            aria-label="Previous page"
                        >
                            <ChevronLeft size={18} />
                        </button>

                        <span className="text-sm app-muted">
                            Page {pagination.currentPage} of{" "}
                            {Math.max(1, pagination.totalPages)}
                        </span>

                        <button
                            onClick={() => handlePageChange(
                                pagination.currentPage + 1
                            )}
                            disabled={
                                loading ||
                                pagination.currentPage >= pagination.totalPages
                            }
                            className="rounded-lg border app-border p-2 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-slate-700"
                            aria-label="Next page"
                        >
                            <ChevronRight size={18} />
                        </button>

                    </div>

                </div>

            </div>

        </div>
    );
}

// =============================================
// SUMMARY CARD COMPONENT
// =============================================

function SummaryCard({ title, value, icon: Icon, color }) {

    const colorClasses = {
        blue: "bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
        red: "bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400",
        green: "bg-green-100 text-green-600 dark:bg-green-950 dark:text-green-400",
        purple: "bg-purple-100 text-purple-600 dark:bg-purple-950 dark:text-purple-400"
    };

    return (
        <div className="app-surface app-border rounded-xl border p-5 shadow-sm">

            <div className="flex items-center justify-between">

                <div>
                    <p className="text-sm app-muted">
                        {title}
                    </p>

                    <h3
                        className="mt-2 text-2xl font-bold"
                        style={{ color: "var(--text-primary)" }}
                    >
                        {value}
                    </h3>
                </div>

                <div className={`rounded-xl p-3 ${colorClasses[color]}`}>
                    <Icon size={23} />
                </div>

            </div>

        </div>
    );
}

export default Predictions;
