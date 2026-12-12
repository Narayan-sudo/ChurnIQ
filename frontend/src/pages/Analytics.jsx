
import { useEffect, useState } from "react";

import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    LineChart,
    Line
} from "recharts";

import {
    Users,
    BrainCircuit,
    TrendingUp,
    ShieldCheck,
    RefreshCw,
    AlertCircle,
    Activity
} from "lucide-react";

import api from "../services/api";

const COLORS = {
    churn: "#ef4444",
    retained: "#22c55e",
    blue: "#3b82f6",
    purple: "#8b5cf6",
    orange: "#f59e0b"
};

function Analytics() {
    const [summary, setSummary] = useState(null);
    const [segmentation, setSegmentation] = useState(null);
    const [riskDistribution, setRiskDistribution] = useState([]);
    const [trends, setTrends] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            setError("");

            const [
                summaryResponse,
                segmentationResponse,
                riskResponse,
                trendsResponse
            ] = await Promise.all([
                api.get("/analytics/summary"),
                api.get("/analytics/segmentation"),
                api.get("/analytics/risk-distribution"),
                api.get("/analytics/trends")
            ]);

            setSummary(summaryResponse.data);
            setSegmentation(segmentationResponse.data);
            setRiskDistribution(
                riskResponse.data.distribution || []
            );
            setTrends(trendsResponse.data.trends || []);

        } catch (err) {
            console.error("Analytics fetch error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load analytics. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const pieData = summary
        ? [
            {
                name: "Churn",
                value: summary.churnPredictions
            },
            {
                name: "Retained",
                value: summary.retainedPredictions
            }
        ]
        : [];

    const formatDate = (date) => {
        return new Date(`${date}T00:00:00`).toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short"
            }
        );
    };

    const formatTooltipDate = (date) => {
        return new Date(`${date}T00:00:00`).toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );
    };

    const axisColor = "var(--text-secondary)";
    const gridColor = "var(--border-color)";

    const tooltipStyle = {
        backgroundColor: "var(--surface)",
        border: "1px solid var(--border-color)",
        borderRadius: "10px",
        color: "var(--text-primary)"
    };

    if (loading && !summary) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <div className="text-center">
                    <RefreshCw
                        size={30}
                        className="mx-auto animate-spin text-blue-600"
                    />
                    <p className="mt-4 app-muted">
                        Loading analytics...
                    </p>
                </div>
            </div>
        );
    }

    if (error && !summary) {
        return (
            <div className="space-y-5">
                <h1 className="text-3xl font-bold">
                    Analytics
                </h1>

                <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                    <AlertCircle size={20} />
                    {error}
                </div>

                <button
                    onClick={fetchAnalytics}
                    className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                >
                    Try Again
                </button>
            </div>
        );
    }

    if (!summary) return null;

    return (
        <div className="space-y-8">

            {/* HEADER */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>
                    <h1
                        className="text-3xl font-bold"
                        style={{ color: "var(--text-primary)" }}
                    >
                        Analytics
                    </h1>

                    <p className="mt-2 app-muted">
                        Understand customer behaviour and churn patterns.
                    </p>
                </div>

                <button
                    onClick={fetchAnalytics}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 rounded-lg border app-border app-surface px-4 py-2.5 text-sm font-medium transition hover:opacity-80 disabled:opacity-50"
                >
                    <RefreshCw
                        size={16}
                        className={loading ? "animate-spin" : ""}
                    />
                    Refresh Data
                </button>

            </div>

            {/* ERROR BANNER */}
            {error && (
                <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {/* KPI CARDS */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                <SummaryCard
                    title="Total Customers"
                    value={summary.totalCustomers}
                    icon={Users}
                    color="blue"
                />

                <SummaryCard
                    title="Total Predictions"
                    value={summary.totalPredictions}
                    icon={BrainCircuit}
                    color="purple"
                />

                <SummaryCard
                    title="Churn Predictions"
                    value={summary.churnPredictions}
                    icon={TrendingUp}
                    color="red"
                />

                <SummaryCard
                    title="Retention Rate"
                    value={`${(100 - summary.churnRate).toFixed(2)}%`}
                    icon={ShieldCheck}
                    color="green"
                />

            </div>

            {/* CHURN OVERVIEW */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">

                <ChartCard
                    title="Churn vs Retention"
                    description="Distribution of all generated predictions."
                    className="xl:col-span-2"
                >
                    <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-2">

                        <div className="h-[280px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={65}
                                        outerRadius={105}
                                        paddingAngle={4}
                                    >
                                        {pieData.map((entry) => (
                                            <Cell
                                                key={entry.name}
                                                fill={
                                                    entry.name === "Churn"
                                                        ? COLORS.churn
                                                        : COLORS.retained
                                                }
                                            />
                                        ))}
                                    </Pie>

                                    <Tooltip contentStyle={tooltipStyle} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="space-y-6">

                            <div>
                                <p className="text-sm app-muted">
                                    Overall Churn Rate
                                </p>
                                <h3 className="mt-1 text-4xl font-bold text-red-500">
                                    {summary.churnRate.toFixed(2)}%
                                </h3>
                            </div>

                            <div className="space-y-4">

                                <div className="flex items-center justify-between">
                                    <span className="flex items-center gap-2 text-sm app-muted">
                                        <span className="h-3 w-3 rounded-full bg-red-500" />
                                        Churned
                                    </span>

                                    <span className="font-semibold">
                                        {summary.churnPredictions}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="flex items-center gap-2 text-sm app-muted">
                                        <span className="h-3 w-3 rounded-full bg-green-500" />
                                        Retained
                                    </span>

                                    <span className="font-semibold">
                                        {summary.retainedPredictions}
                                    </span>
                                </div>

                            </div>

                        </div>

                    </div>
                </ChartCard>

                <ChartCard
                    title="Risk Distribution"
                    description="Customers grouped by churn probability."
                >
                    <div className="h-[280px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={riskDistribution}
                                margin={{
                                    top: 15,
                                    right: 10,
                                    left: -15,
                                    bottom: 5
                                }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke={gridColor}
                                />

                                <XAxis
                                    dataKey="level"
                                    tick={{ fill: axisColor, fontSize: 12 }}
                                    axisLine={{ stroke: gridColor }}
                                />

                                <YAxis
                                    allowDecimals={false}
                                    tick={{ fill: axisColor, fontSize: 12 }}
                                    axisLine={false}
                                />

                                <Tooltip contentStyle={tooltipStyle} />

                                <Bar
                                    dataKey="count"
                                    name="Customers"
                                    radius={[6, 6, 0, 0]}
                                >
                                    {riskDistribution.map((entry) => (
                                        <Cell
                                            key={entry.level}
                                            fill={
                                                entry.level === "High"
                                                    ? COLORS.churn
                                                    : entry.level === "Medium"
                                                        ? COLORS.orange
                                                        : COLORS.retained
                                            }
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </ChartCard>

            </div>

            {/* GEOGRAPHY ANALYSIS */}
            <ChartCard
                title="Geography-wise Churn Analysis"
                description="Compare churned and retained predictions across countries."
            >
                <div className="h-[320px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={segmentation?.geography || []}
                            margin={{
                                top: 15,
                                right: 20,
                                left: 0,
                                bottom: 5
                            }}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke={gridColor}
                            />

                            <XAxis
                                dataKey="_id"
                                tick={{ fill: axisColor, fontSize: 12 }}
                                axisLine={{ stroke: gridColor }}
                            />

                            <YAxis
                                allowDecimals={false}
                                tick={{ fill: axisColor, fontSize: 12 }}
                                axisLine={false}
                            />

                            <Tooltip contentStyle={tooltipStyle} />
                            <Legend />

                            <Bar
                                dataKey="churned"
                                name="Churned"
                                fill={COLORS.churn}
                                radius={[5, 5, 0, 0]}
                            />

                            <Bar
                                dataKey="retained"
                                name="Retained"
                                fill={COLORS.retained}
                                radius={[5, 5, 0, 0]}
                            />

                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </ChartCard>

            {/* AGE AND GENDER ANALYSIS */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                <ChartCard
                    title="Age Group Analysis"
                    description="Churn and retention across customer age groups."
                >
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={segmentation?.ageGroups || []}
                                margin={{
                                    top: 15,
                                    right: 10,
                                    left: -15,
                                    bottom: 5
                                }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke={gridColor}
                                />

                                <XAxis
                                    dataKey="_id"
                                    tick={{ fill: axisColor, fontSize: 12 }}
                                    axisLine={{ stroke: gridColor }}
                                />

                                <YAxis
                                    allowDecimals={false}
                                    tick={{ fill: axisColor, fontSize: 12 }}
                                    axisLine={false}
                                />

                                <Tooltip contentStyle={tooltipStyle} />
                                <Legend />

                                <Bar
                                    dataKey="churned"
                                    name="Churned"
                                    fill={COLORS.churn}
                                    radius={[5, 5, 0, 0]}
                                />

                                <Bar
                                    dataKey="retained"
                                    name="Retained"
                                    fill={COLORS.retained}
                                    radius={[5, 5, 0, 0]}
                                />

                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </ChartCard>

                <ChartCard
                    title="Gender-wise Analysis"
                    description="Churn and retention by gender."
                >
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={segmentation?.gender || []}
                                margin={{
                                    top: 15,
                                    right: 10,
                                    left: -15,
                                    bottom: 5
                                }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke={gridColor}
                                />

                                <XAxis
                                    dataKey="_id"
                                    tick={{ fill: axisColor, fontSize: 12 }}
                                    axisLine={{ stroke: gridColor }}
                                />

                                <YAxis
                                    allowDecimals={false}
                                    tick={{ fill: axisColor, fontSize: 12 }}
                                    axisLine={false}
                                />

                                <Tooltip contentStyle={tooltipStyle} />
                                <Legend />

                                <Bar
                                    dataKey="churned"
                                    name="Churned"
                                    fill={COLORS.churn}
                                    radius={[5, 5, 0, 0]}
                                />

                                <Bar
                                    dataKey="retained"
                                    name="Retained"
                                    fill={COLORS.retained}
                                    radius={[5, 5, 0, 0]}
                                />

                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </ChartCard>

            </div>

            {/* DAILY PREDICTION TRENDS */}
            <ChartCard
                title="Prediction Trends"
                description="Daily churn and retention predictions over the last 30 days."
            >
                <div className="h-[340px]">
                    {trends.length === 0 ? (
                        <div className="flex h-full items-center justify-center text-sm app-muted">
                            No prediction activity recorded in the last 30 days.
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                                data={trends}
                                margin={{
                                    top: 15,
                                    right: 20,
                                    left: 0,
                                    bottom: 5
                                }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke={gridColor}
                                />

                                <XAxis
                                    dataKey="_id"
                                    tickFormatter={formatDate}
                                    tick={{ fill: axisColor, fontSize: 11 }}
                                    axisLine={{ stroke: gridColor }}
                                />

                                <YAxis
                                    allowDecimals={false}
                                    tick={{ fill: axisColor, fontSize: 12 }}
                                    axisLine={false}
                                />

                                <Tooltip
                                    contentStyle={tooltipStyle}
                                    labelFormatter={formatTooltipDate}
                                />

                                <Legend />

                                <Line
                                    type="monotone"
                                    dataKey="churned"
                                    name="Churned"
                                    stroke={COLORS.churn}
                                    strokeWidth={2.5}
                                    dot={false}
                                    activeDot={{ r: 5 }}
                                />

                                <Line
                                    type="monotone"
                                    dataKey="retained"
                                    name="Retained"
                                    stroke={COLORS.retained}
                                    strokeWidth={2.5}
                                    dot={false}
                                    activeDot={{ r: 5 }}
                                />

                            </LineChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </ChartCard>

            {/* FOOTNOTE */}
            <div className="flex items-start gap-3 rounded-lg border app-border p-4">
                <Activity
                    size={19}
                    className="mt-0.5 shrink-0 text-blue-500"
                />

                <p className="text-sm app-muted">
                    Analytics are based on generated model predictions.
                    Customer segmentation counts prediction records, so a
                    customer with multiple predictions may appear more than
                    once. Risk categories use probability thresholds:
                    Low below 30%, Medium from 30% to below 60%, and
                    High at 60% or above.
                </p>
            </div>

        </div>
    );
}

// =============================================
// SUMMARY CARD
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
                        {Number(value).toLocaleString("en-IN")}
                    </h3>
                </div>

                <div className={`rounded-xl p-3 ${colorClasses[color]}`}>
                    <Icon size={23} />
                </div>

            </div>

        </div>
    );
}

// =============================================
// REUSABLE CHART CARD
// =============================================

function ChartCard({ title, description, children, className = "" }) {
    return (
        <div
            className={`app-surface app-border rounded-xl border p-5 shadow-sm ${className}`}
        >
            <div className="mb-5">
                <h2
                    className="text-lg font-semibold"
                    style={{ color: "var(--text-primary)" }}
                >
                    {title}
                </h2>

                <p className="mt-1 text-sm app-muted">
                    {description}
                </p>
            </div>

            {children}
        </div>
    );
}

export default Analytics;
