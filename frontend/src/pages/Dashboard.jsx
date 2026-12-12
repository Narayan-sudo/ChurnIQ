
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

import {
  Users,
  BrainCircuit,
  UserCheck,
  UserX,
  TrendingUp,
  ArrowRight
} from "lucide-react";

const Dashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [customers, setCustomers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [analyticsResponse, customerResponse] = await Promise.all([
          api.get("/analytics/summary"),
          api.get("/customers?page=1&limit=5")
        ]);

        setAnalytics(analyticsResponse.data);
        setCustomers(customerResponse.data.customers || []);

      } catch (error) {
        console.error("Dashboard fetch failed:", error);
        setError("Unable to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const stats = analytics ? [
    {
      title: "Total Customers",
      value: analytics.totalCustomers,
      icon: Users,
      iconColor: "bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400"
    },
    {
      title: "Total Predictions",
      value: analytics.totalPredictions,
      icon: BrainCircuit,
      iconColor: "bg-purple-100 text-purple-600 dark:bg-purple-950 dark:text-purple-400"
    },
    {
      title: "Retained Customers",
      value: analytics.retainedPredictions,
      icon: UserCheck,
      iconColor: "bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400"
    },
    {
      title: "Churned Customers",
      value: analytics.churnPredictions,
      icon: UserX,
      iconColor: "bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400"
    }
  ] : [];

  if (loading) {
    return (
      <div className="app-muted">
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-red-500">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Dashboard Heading */}
      <div>
        <h1
          className="text-2xl font-bold"
          style={{ color: "var(--text-primary)" }}
        >
          Overview
        </h1>

        <p className="mt-2 app-muted">
          Monitor customer activity and predict customer churn.
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="app-surface p-6 rounded-xl border app-border shadow-sm transition-colors duration-200"
            >
              <div className="flex items-center justify-between">

                <div>
                  <p className="text-sm app-muted">
                    {stat.title}
                  </p>

                  <h2
                    className="text-3xl font-bold mt-3"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {Number(stat.value || 0).toLocaleString()}
                  </h2>
                </div>

                <div className={`p-3 rounded-xl ${stat.iconColor}`}>
                  <Icon size={24} />
                </div>

              </div>
            </div>
          );
        })}

      </div>

      {/* Overall Churn Rate */}
      <div className="app-surface p-6 rounded-xl border app-border shadow-sm">

        <div className="flex items-center gap-3">

          <div className="bg-orange-100 text-orange-600 dark:bg-orange-950 dark:text-orange-400 p-3 rounded-xl">
            <TrendingUp size={24} />
          </div>

          <div>
            <p className="text-sm app-muted">
              Overall Churn Rate
            </p>

            <h2
              className="text-3xl font-bold mt-1"
              style={{ color: "var(--text-primary)" }}
            >
              {analytics.churnRate}%
            </h2>
          </div>

        </div>

        <p className="text-sm app-muted mt-4">
          Percentage of saved predictions classified as churn.
        </p>

      </div>

      {/* Recent Customers */}
      <div className="app-surface rounded-xl border app-border shadow-sm overflow-hidden">

        <div className="flex items-center justify-between p-6 border-b app-border">

          <div>
            <h2
              className="text-lg font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              Recent Customers
            </h2>

            <p className="text-sm app-muted mt-1">
              Latest customers added to ChurnIQ
            </p>
          </div>

          <button
            onClick={() => navigate("/customers")}
            className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
          >
            View all
            <ArrowRight size={16} />
          </button>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead
              className="border-b app-border"
              style={{
                background: "var(--app-bg)",
                color: "var(--text-secondary)"
              }}
            >
              <tr>
                <th className="px-6 py-4 font-semibold">Customer Name</th>
                <th className="px-6 py-4 font-semibold">Customer ID</th>
                <th className="px-6 py-4 font-semibold">Age</th>
                <th className="px-6 py-4 font-semibold">Geography</th>
                <th className="px-6 py-4 font-semibold">Gender</th>
                <th className="px-6 py-4 font-semibold">Credit Score</th>
                <th className="px-6 py-4 font-semibold">Date Added</th>
              </tr>
            </thead>

            <tbody className="divide-y app-border">

              {customers.map((customer) => (

                <tr
                  key={customer._id}
                  className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50"
                >

                  <td
                    className="px-6 py-4 font-medium whitespace-nowrap"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {customer.customerName || "Unnamed"}
                  </td>

                  <td className="px-6 py-4 app-muted whitespace-nowrap">
                    {customer.customerRef || "N/A"}
                  </td>

                  <td className="px-6 py-4 app-muted">
                    {customer.Age}
                  </td>

                  <td className="px-6 py-4 app-muted">
                    {customer.Geography}
                  </td>

                  <td className="px-6 py-4 app-muted">
                    {customer.Gender}
                  </td>

                  <td className="px-6 py-4 app-muted">
                    {customer.CreditScore}
                  </td>

                  <td className="px-6 py-4 app-muted whitespace-nowrap">
                    {customer.createdAt
                      ? new Date(customer.createdAt).toLocaleDateString()
                      : "N/A"}
                  </td>

                </tr>

              ))}

              {customers.length === 0 && (

                <tr>
                  <td
                    colSpan="7"
                    className="text-center py-8 app-muted"
                  >
                    No customers found.
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
};

export default Dashboard;
