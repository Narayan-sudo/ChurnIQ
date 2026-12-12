
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    ArrowLeft,
    UserRound,
    Activity,
    BrainCircuit,
    CalendarDays,
    Clock,
    AlertCircle,
    RefreshCw,
    Pencil,
    Save,
    X
} from "lucide-react";

import api from "../services/api";

function CustomerDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [customer, setCustomer] = useState(null);
    const [predictions, setPredictions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [editMode, setEditMode] = useState(false);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");
    const [formData, setFormData] = useState({});

    const fetchCustomerDetails = async () => {
        try {
            setLoading(true);
            setError("");

            const [customerResponse, predictionResponse] =
                await Promise.all([
                    api.get(`/customers/${id}`),
                    api.get(`/customers/${id}/predictions`)
                ]);

            setCustomer(customerResponse.data);
            setPredictions(predictionResponse.data.predictions || []);

            setFormData({
                customerName: customerResponse.data.customerName || "",
                customerRef: customerResponse.data.customerRef || "",
                CreditScore: customerResponse.data.CreditScore ?? "",
                Geography: customerResponse.data.Geography || "France",
                Gender: customerResponse.data.Gender || "Male",
                Age: customerResponse.data.Age ?? "",
                Tenure: customerResponse.data.Tenure ?? "",
                Balance: customerResponse.data.Balance ?? "",
                NumOfProducts: customerResponse.data.NumOfProducts ?? "",
                EstimatedSalary: customerResponse.data.EstimatedSalary ?? ""
            });

        } catch (err) {
            console.error("Customer details error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load customer details."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCustomerDetails();
    }, [id]);

    const handleEdit = () => {
        setFormData({
            customerName: customer.customerName || "",
            customerRef: customer.customerRef || "",
            CreditScore: customer.CreditScore ?? "",
            Geography: customer.Geography || "France",
            Gender: customer.Gender || "Male",
            Age: customer.Age ?? "",
            Tenure: customer.Tenure ?? "",
            Balance: customer.Balance ?? "",
            NumOfProducts: customer.NumOfProducts ?? "",
            EstimatedSalary: customer.EstimatedSalary ?? ""
        });

        setFormError("");
        setEditMode(true);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSave = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setFormError("");

            const numericFields = [
                "CreditScore",
                "Age",
                "Tenure",
                "Balance",
                "NumOfProducts",
                "EstimatedSalary"
            ];

            const updatedData = { ...formData };

            numericFields.forEach((field) => {
                updatedData[field] = Number(updatedData[field]);
            });

            await api.put(`/customers/${id}`, updatedData);

            setEditMode(false);

            await fetchCustomerDetails();

        } catch (err) {
            console.error("Customer update error:", err);

            setFormError(
                err.response?.data?.message ||
                "Unable to update customer. Please check the entered information."
            );

        } finally {
            setSaving(false);
        }
    };

    const handleCancelEdit = () => {
        setFormData({
            customerName: customer.customerName || "",
            customerRef: customer.customerRef || "",
            CreditScore: customer.CreditScore ?? "",
            Geography: customer.Geography || "France",
            Gender: customer.Gender || "Male",
            Age: customer.Age ?? "",
            Tenure: customer.Tenure ?? "",
            Balance: customer.Balance ?? "",
            NumOfProducts: customer.NumOfProducts ?? "",
            EstimatedSalary: customer.EstimatedSalary ?? ""
        });

        setFormError("");
        setEditMode(false);
    };

    const formatCurrency = (value) => {
        return Number(value || 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        });
    };

    const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    };

    const getStatus = (prediction) => {
        if (prediction.status) return prediction.status;

        return Number(prediction.prediction) === 1
            ? "Churn"
            : "Retained";
    };

    const latestPrediction = predictions[0];

    const latestStatus = latestPrediction
        ? getStatus(latestPrediction)
        : null;

    const isChurn = latestStatus === "Churn";

    const primaryTextStyle = {
        color: "var(--text-primary)"
    };

    const cardClass =
        "rounded-xl border app-border app-surface p-6 shadow-sm";

    const labelClass =
        "text-sm app-muted";

    const valueClass =
        "mt-1 text-base font-semibold";

    const inputClass =
        "mt-2 w-full rounded-lg border app-border app-surface px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

    const renderInput = (
        label,
        name,
        type = "text",
        options = {}
    ) => (
        <div>
            <label
                htmlFor={name}
                className={labelClass}
            >
                {label}
            </label>

            <input
                id={name}
                name={name}
                type={type}
                value={formData[name] ?? ""}
                onChange={handleChange}
                required
                step={type === "number" ? "any" : undefined}
                className={inputClass}
            />
        </div>
    );

    const renderSelect = (label, name, options) => (
        <div>
            <label
                htmlFor={name}
                className={labelClass}
            >
                {label}
            </label>

            <select
                id={name}
                name={name}
                value={formData[name] ?? ""}
                onChange={handleChange}
                required
                className={inputClass}
            >
                {options.map((option) => (
                    <option key={option} value={option}>
                        {option}
                    </option>
                ))}
            </select>
        </div>
    );

    if (loading) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center">
                <div className="text-center">
                    <RefreshCw
                        size={28}
                        className="mx-auto mb-3 animate-spin text-blue-600"
                    />

                    <p className="text-sm app-muted">
                        Loading customer profile...
                    </p>
                </div>
            </div>
        );
    }

    if (error || !customer) {
        return (
            <div className="rounded-xl border app-border app-surface p-10 text-center">

                <AlertCircle
                    size={36}
                    className="mx-auto mb-3 text-red-500"
                />

                <h2
                    className="text-lg font-semibold"
                    style={primaryTextStyle}
                >
                    Unable to load customer
                </h2>

                <p className="mt-2 text-sm app-muted">
                    {error || "Customer not found."}
                </p>

                <div className="mt-6 flex justify-center gap-3">
                    <button
                        onClick={() => navigate("/customers")}
                        className="rounded-lg border app-border px-4 py-2 text-sm app-muted"
                    >
                        Back to Customers
                    </button>

                    <button
                        onClick={fetchCustomerDetails}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                    >
                        Try Again
                    </button>
                </div>

            </div>
        );
    }

    return (
        <div className="min-w-0 space-y-6">

            {/* Back Button */}
            <button
                onClick={() => navigate("/customers")}
                className="flex items-center gap-2 text-sm font-medium text-blue-600 transition hover:text-blue-700"
            >
                <ArrowLeft size={17} />
                Back to Customers
            </button>

            {/* Customer Heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                <div className="flex items-center gap-4">

                    <div className="rounded-2xl bg-blue-100 p-4 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                        <UserRound size={30} />
                    </div>

                    <div>
                        <h1
                            className="text-2xl font-bold"
                            style={primaryTextStyle}
                        >
                            {customer.customerName || "Unnamed Customer"}
                        </h1>

                        <p className="mt-1 text-sm app-muted">
                            Customer ID: {customer.customerRef || customer._id}
                        </p>
                    </div>

                </div>

                <div className="text-sm app-muted">
                    <span className="font-medium">Customer since:</span>{" "}
                    {customer.createdAt
                        ? new Date(customer.createdAt).toLocaleDateString("en-IN")
                        : "Not available"}
                </div>

            </div>

            {/* Latest Prediction */}
            <div className={cardClass}>

                <div className="mb-5 flex items-center gap-2">
                    <BrainCircuit size={20} className="text-blue-600" />

                    <h2
                        className="font-semibold"
                        style={primaryTextStyle}
                    >
                        Latest Churn Prediction
                    </h2>
                </div>

                {latestPrediction ? (

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">

                        <div>
                            <p className={labelClass}>
                                Prediction Status
                            </p>

                            <div className="mt-2">
                                <span
                                    className={`inline-flex rounded-full px-3 py-1.5 text-sm font-semibold ${
                                        isChurn
                                            ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                                            : "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
                                    }`}
                                >
                                    {latestStatus}
                                </span>
                            </div>
                        </div>

                        <div>
                            <p className={labelClass}>
                                Churn Probability
                            </p>

                            <p
                                className="mt-1 text-2xl font-bold"
                                style={primaryTextStyle}
                            >
                                {(
                                    Number(latestPrediction.churnProbability) * 100
                                ).toFixed(2)}%
                            </p>
                        </div>

                        <div>
                            <p className={labelClass}>
                                Prediction Date
                            </p>

                            <p
                                className="mt-1 font-semibold"
                                style={primaryTextStyle}
                            >
                                {formatDate(
                                    latestPrediction.predictedAt ||
                                    latestPrediction.createdAt
                                )}
                            </p>
                        </div>

                    </div>

                ) : (

                    <div className="rounded-lg border border-dashed app-border p-6 text-center">
                        <Activity
                            size={30}
                            className="mx-auto mb-2 app-muted"
                        />

                        <p
                            className="font-medium"
                            style={primaryTextStyle}
                        >
                            No predictions available
                        </p>

                        <p className="mt-1 text-sm app-muted">
                            A churn prediction has not yet been generated for this customer.
                        </p>

                    </div>

                )}

            </div>

            {/* Customer Information */}
            <div className={cardClass}>

                <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                    <div className="flex items-center gap-2">
                        <UserRound size={20} className="text-blue-600" />

                        <h2
                            className="font-semibold"
                            style={primaryTextStyle}
                        >
                            Customer Information
                        </h2>
                    </div>

                    {!editMode && (
                        <button
                            onClick={handleEdit}
                            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                        >
                            <Pencil size={16} />
                            Edit Customer
                        </button>
                    )}

                </div>

                {editMode ? (

                    <form onSubmit={handleSave}>

                        <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">

                            {renderInput("Customer Name", "customerName")}

                            {renderInput("Customer ID", "customerRef")}

                            {renderInput("Credit Score", "CreditScore", "number")}

                            {renderSelect(
                                "Geography",
                                "Geography",
                                ["France", "Spain", "Germany"]
                            )}

                            {renderSelect(
                                "Gender",
                                "Gender",
                                ["Male", "Female"]
                            )}

                            {renderInput("Age", "Age", "number")}

                            {renderInput("Tenure (Years)", "Tenure", "number")}

                            {renderInput("Account Balance", "Balance", "number")}

                            {renderInput("Number of Products", "NumOfProducts", "number")}

                            {renderInput("Estimated Salary", "EstimatedSalary", "number")}

                        </div>

                        {formError && (
                            <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                                {formError}
                            </div>
                        )}

                        <div className="mt-6 flex flex-wrap justify-end gap-3">

                            <button
                                type="button"
                                onClick={handleCancelEdit}
                                disabled={saving}
                                className="flex items-center gap-2 rounded-lg border app-border px-4 py-2.5 text-sm font-medium app-muted transition hover:opacity-80 disabled:opacity-50"
                            >
                                <X size={16} />
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={saving}
                                className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {saving ? (
                                    <>
                                        <RefreshCw size={16} className="animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Save size={16} />
                                        Save Changes
                                    </>
                                )}
                            </button>

                        </div>

                    </form>

                ) : (

                    <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">

                        <div>
                            <p className={labelClass}>Customer Name</p>
                            <p className={valueClass} style={primaryTextStyle}>
                                {customer.customerName || "Unnamed"}
                            </p>
                        </div>

                        <div>
                            <p className={labelClass}>Customer ID</p>
                            <p className={valueClass} style={primaryTextStyle}>
                                {customer.customerRef || customer._id}
                            </p>
                        </div>

                        <div>
                            <p className={labelClass}>Credit Score</p>
                            <p className={valueClass} style={primaryTextStyle}>
                                {customer.CreditScore}
                            </p>
                        </div>

                        <div>
                            <p className={labelClass}>Geography</p>
                            <p className={valueClass} style={primaryTextStyle}>
                                {customer.Geography}
                            </p>
                        </div>

                        <div>
                            <p className={labelClass}>Gender</p>
                            <p className={valueClass} style={primaryTextStyle}>
                                {customer.Gender}
                            </p>
                        </div>

                        <div>
                            <p className={labelClass}>Age</p>
                            <p className={valueClass} style={primaryTextStyle}>
                                {customer.Age} years
                            </p>
                        </div>

                        <div>
                            <p className={labelClass}>Tenure</p>
                            <p className={valueClass} style={primaryTextStyle}>
                                {customer.Tenure} years
                            </p>
                        </div>

                        <div>
                            <p className={labelClass}>Account Balance</p>
                            <p className={valueClass} style={primaryTextStyle}>
                                {formatCurrency(customer.Balance)}
                            </p>
                        </div>

                        <div>
                            <p className={labelClass}>Number of Products</p>
                            <p className={valueClass} style={primaryTextStyle}>
                                {customer.NumOfProducts}
                            </p>
                        </div>

                        <div>
                            <p className={labelClass}>Estimated Salary</p>
                            <p className={valueClass} style={primaryTextStyle}>
                                {formatCurrency(customer.EstimatedSalary)}
                            </p>
                        </div>

                        <div>
                            <p className={labelClass}>Date Added</p>
                            <p className={valueClass} style={primaryTextStyle}>
                                {customer.createdAt
                                    ? new Date(customer.createdAt).toLocaleDateString("en-IN")
                                    : "Not available"}
                            </p>
                        </div>

                    </div>

                )}

            </div>

            {/* Prediction History */}
            <div className="overflow-hidden rounded-xl border app-border app-surface shadow-sm">

                <div className="border-b app-border px-6 py-5">

                    <div className="flex items-center gap-2">
                        <Clock size={20} className="text-blue-600" />

                        <h2
                            className="font-semibold"
                            style={primaryTextStyle}
                        >
                            Prediction History
                        </h2>
                    </div>

                    <p className="mt-1 text-sm app-muted">
                        {predictions.length} prediction
                        {predictions.length === 1 ? "" : "s"} recorded for this customer
                    </p>

                </div>

                {predictions.length === 0 ? (

                    <div className="p-10 text-center">
                        <CalendarDays
                            size={32}
                            className="mx-auto mb-3 app-muted"
                        />

                        <p className="text-sm app-muted">
                            No prediction history to display.
                        </p>
                    </div>

                ) : (

                    <div className="max-w-full overflow-x-auto">

                        <table className="w-full min-w-[700px] text-left text-sm">

                            <thead
                                style={{
                                    background: "var(--app-bg)",
                                    color: "var(--text-secondary)"
                                }}
                                className="border-b app-border text-xs uppercase tracking-wide"
                            >
                                <tr>
                                    <th className="px-6 py-4 font-semibold">
                                        Prediction Date
                                    </th>

                                    <th className="px-6 py-4 font-semibold">
                                        Status
                                    </th>

                                    <th className="px-6 py-4 font-semibold">
                                        Churn Probability
                                    </th>

                                    <th className="px-6 py-4 font-semibold">
                                        Model Version
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y app-border">

                                {predictions.map((prediction) => {
                                    const status = getStatus(prediction);
                                    const churned = status === "Churn";

                                    return (
                                        <tr key={prediction._id}>

                                            <td className="whitespace-nowrap px-6 py-4 app-muted">
                                                {formatDate(
                                                    prediction.predictedAt ||
                                                    prediction.createdAt
                                                )}
                                            </td>

                                            <td className="px-6 py-4">
                                                <span
                                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                                        churned
                                                            ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                                                            : "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
                                                    }`}
                                                >
                                                    {status}
                                                </span>
                                            </td>

                                            <td
                                                className="px-6 py-4 font-medium"
                                                style={primaryTextStyle}
                                            >
                                                {(
                                                    Number(prediction.churnProbability) * 100
                                                ).toFixed(2)}%
                                            </td>

                                            <td className="px-6 py-4 app-muted">
                                                {prediction.modelVersion || "Not recorded"}
                                            </td>

                                        </tr>
                                    );
                                })}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </div>
    );
}

export default CustomerDetails;
