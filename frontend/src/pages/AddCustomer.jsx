
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    UserPlus,
    User,
    Hash,
    ArrowLeft,
    Loader2,
    CheckCircle2,
    AlertCircle,
    Users,
    Activity
} from "lucide-react";

import api from "../services/api";

const initialForm = {
    customerName: "",
    customerRef: "",
    CreditScore: "",
    Geography: "France",
    Gender: "Male",
    Age: "",
    Tenure: "",
    Balance: "",
    NumOfProducts: "1",
    EstimatedSalary: ""
};

function AddCustomer() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState(initialForm);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [result, setResult] = useState(null);

    // HANDLE INPUT CHANGES

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // FORM VALIDATION

    const validateForm = (payload) => {
        if (!payload.customerName) {
            return "Customer name is required.";
        }

        if (!payload.customerRef) {
            return "Company-provided Customer ID is required.";
        }

        if (
            !Number.isInteger(payload.CreditScore) ||
            payload.CreditScore < 300 ||
            payload.CreditScore > 850
        ) {
            return "Credit Score must be an integer between 300 and 850.";
        }

        if (
            !Number.isInteger(payload.Age) ||
            payload.Age < 1 ||
            payload.Age > 100
        ) {
            return "Age must be an integer between 1 and 100.";
        }

        if (
            !Number.isInteger(payload.Tenure) ||
            payload.Tenure < 0 ||
            payload.Tenure > 10
        ) {
            return "Tenure must be an integer between 0 and 10.";
        }

        if (payload.Balance < 0) {
            return "Balance cannot be negative.";
        }

        if (
            !Number.isInteger(payload.NumOfProducts) ||
            payload.NumOfProducts < 1 ||
            payload.NumOfProducts > 4
        ) {
            return "Number of products must be between 1 and 4.";
        }

        if (payload.EstimatedSalary < 0) {
            return "Estimated salary cannot be negative.";
        }

        if (!["France", "Spain", "Germany"].includes(payload.Geography)) {
            return "Please select a valid geography.";
        }

        if (!["Male", "Female"].includes(payload.Gender)) {
            return "Please select a valid gender.";
        }

        return null;
    };

    // SUBMIT CUSTOMER AND GENERATE PREDICTION

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setResult(null);

        const payload = {
            customerName: formData.customerName.trim(),
            customerRef: formData.customerRef.trim().toUpperCase(),
            CreditScore: Number(formData.CreditScore),
            Geography: formData.Geography,
            Gender: formData.Gender,
            Age: Number(formData.Age),
            Tenure: Number(formData.Tenure),
            Balance: Number(formData.Balance),
            NumOfProducts: Number(formData.NumOfProducts),
            EstimatedSalary: Number(formData.EstimatedSalary)
        };

        const numericFields = [
            "CreditScore",
            "Age",
            "Tenure",
            "Balance",
            "NumOfProducts",
            "EstimatedSalary"
        ];

        for (const field of numericFields) {
            if (
                formData[field] === "" ||
                !Number.isFinite(payload[field])
            ) {
                setError(`${field} must contain a valid number.`);
                return;
            }
        }

        const validationError = validateForm(payload);

        if (validationError) {
            setError(validationError);
            return;
        }

        setLoading(true);

        try {
            const response = await api.post("/predict", payload);

            setResult({
                ...response.data,
                customerName: payload.customerName,
                customerRef: payload.customerRef
            });

            setFormData(initialForm);

        } catch (err) {
            console.error("Customer prediction error:", err);

            if (err.response?.status === 409) {
                setError(
                    "This Customer ID already exists. Please enter a unique company Customer ID."
                );
            } else {
                setError(
                    err.response?.data?.error ||
                    err.response?.data?.message ||
                    "Unable to add customer and generate prediction."
                );
            }

        } finally {
            setLoading(false);
        }
    };

    // THEME-AWARE STYLING

    const inputClass =
        "mt-2 w-full rounded-lg border app-border app-surface px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60";

    const labelClass =
        "text-sm font-medium";

    const cardClass =
        "rounded-xl border app-border app-surface p-6 shadow-sm";

    const headingStyle = {
        color: "var(--text-primary)"
    };

    const mutedStyle = {
        color: "var(--text-secondary)"
    };

    const accentStyle = (color) => ({
        background: `color-mix(in srgb, var(--surface) 88%, ${color} 12%)`,
        color
    });

    return (
        <div className="mx-auto max-w-5xl space-y-6">

            {/* PAGE HEADING */}

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                <div>
                    <h1
                        className="text-2xl font-bold"
                        style={headingStyle}
                    >
                        Add New Customer
                    </h1>

                    <p
                        className="mt-1 text-sm"
                        style={mutedStyle}
                    >
                        Register a customer and generate a churn prediction.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => navigate("/customers")}
                    className="flex items-center gap-2 self-start rounded-lg border app-border app-surface px-4 py-2.5 text-sm font-medium app-muted transition hover:opacity-80"
                >
                    <ArrowLeft size={17} />
                    Back to Customers
                </button>

            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

                {/* CUSTOMER IDENTIFICATION */}

                <div className={cardClass}>

                    <div className="mb-6 flex items-center gap-3">

                        <div
                            className="rounded-lg p-3"
                            style={accentStyle("#2563eb")}
                        >
                            <Users size={22} />
                        </div>

                        <div>
                            <h2
                                className="font-semibold"
                                style={headingStyle}
                            >
                                Customer Identification
                            </h2>

                            <p className="text-sm app-muted">
                                Enter the customer's name and company-assigned ID.
                            </p>
                        </div>

                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                        <div>
                            <label className={labelClass}>
                                Customer Name *
                            </label>

                            <div className="relative">
                                <User
                                    size={17}
                                    className="absolute left-4 top-5 app-muted"
                                />

                                <input
                                    type="text"
                                    name="customerName"
                                    value={formData.customerName}
                                    onChange={handleChange}
                                    placeholder="Enter customer full name"
                                    className={`${inputClass} pl-11`}
                                    required
                                    maxLength={100}
                                    disabled={loading}
                                />
                            </div>
                        </div>

                        <div>
                            <label className={labelClass}>
                                Company Customer ID *
                            </label>

                            <div className="relative">
                                <Hash
                                    size={17}
                                    className="absolute left-4 top-5 app-muted"
                                />

                                <input
                                    type="text"
                                    name="customerRef"
                                    value={formData.customerRef}
                                    onChange={handleChange}
                                    placeholder="Example: CUST-001"
                                    className={`${inputClass} pl-11`}
                                    required
                                    maxLength={50}
                                    disabled={loading}
                                />
                            </div>

                            <p className="mt-2 text-xs app-muted">
                                Enter a unique ID assigned by your company.
                            </p>
                        </div>

                    </div>

                </div>

                {/* CUSTOMER INFORMATION */}

                <div className={cardClass}>

                    <div className="mb-6 flex items-center gap-3">

                        <div
                            className="rounded-lg p-3"
                            style={accentStyle("#9333ea")}
                        >
                            <User size={22} />
                        </div>

                        <div>
                            <h2
                                className="font-semibold"
                                style={headingStyle}
                            >
                                Customer Information
                            </h2>

                            <p className="text-sm app-muted">
                                Enter demographic details.
                            </p>
                        </div>

                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                        <div>
                            <label className={labelClass}>
                                Age *
                            </label>

                            <input
                                type="number"
                                name="Age"
                                value={formData.Age}
                                onChange={handleChange}
                                placeholder="Enter age"
                                min="1"
                                max="100"
                                step="1"
                                className={inputClass}
                                required
                                disabled={loading}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Gender *
                            </label>

                            <select
                                name="Gender"
                                value={formData.Gender}
                                onChange={handleChange}
                                className={inputClass}
                                disabled={loading}
                            >
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                            </select>
                        </div>

                        <div>
                            <label className={labelClass}>
                                Geography *
                            </label>

                            <select
                                name="Geography"
                                value={formData.Geography}
                                onChange={handleChange}
                                className={inputClass}
                                disabled={loading}
                            >
                                <option value="France">France</option>
                                <option value="Spain">Spain</option>
                                <option value="Germany">Germany</option>
                            </select>
                        </div>

                        <div>
                            <label className={labelClass}>
                                Tenure *
                            </label>

                            <input
                                type="number"
                                name="Tenure"
                                value={formData.Tenure}
                                onChange={handleChange}
                                placeholder="Years with the bank"
                                min="0"
                                max="10"
                                step="1"
                                className={inputClass}
                                required
                                disabled={loading}
                            />
                        </div>

                    </div>

                </div>

                {/* FINANCIAL INFORMATION */}

                <div className={cardClass}>

                    <div className="mb-6 flex items-center gap-3">

                        <div
                            className="rounded-lg p-3"
                            style={accentStyle("#16a34a")}
                        >
                            <Activity size={22} />
                        </div>

                        <div>
                            <h2
                                className="font-semibold"
                                style={headingStyle}
                            >
                                Financial Information
                            </h2>

                            <p className="text-sm app-muted">
                                Enter account and financial details.
                            </p>
                        </div>

                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                        <div>
                            <label className={labelClass}>
                                Credit Score *
                            </label>

                            <input
                                type="number"
                                name="CreditScore"
                                value={formData.CreditScore}
                                onChange={handleChange}
                                placeholder="300–850"
                                min="300"
                                max="850"
                                step="1"
                                className={inputClass}
                                required
                                disabled={loading}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Account Balance *
                            </label>

                            <input
                                type="number"
                                name="Balance"
                                value={formData.Balance}
                                onChange={handleChange}
                                placeholder="Enter account balance"
                                min="0"
                                step="any"
                                className={inputClass}
                                required
                                disabled={loading}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Number of Products *
                            </label>

                            <select
                                name="NumOfProducts"
                                value={formData.NumOfProducts}
                                onChange={handleChange}
                                className={inputClass}
                                disabled={loading}
                            >
                                <option value="1">1</option>
                                <option value="2">2</option>
                                <option value="3">3</option>
                                <option value="4">4</option>
                            </select>
                        </div>

                        <div>
                            <label className={labelClass}>
                                Estimated Salary *
                            </label>

                            <input
                                type="number"
                                name="EstimatedSalary"
                                value={formData.EstimatedSalary}
                                onChange={handleChange}
                                placeholder="Enter estimated salary"
                                min="0"
                                step="any"
                                className={inputClass}
                                required
                                disabled={loading}
                            />
                        </div>

                    </div>

                </div>

                {/* ERROR MESSAGE */}

                {error && (
                    <div className="flex items-start gap-3 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">

                        <AlertCircle
                            size={19}
                            className="mt-0.5 shrink-0"
                        />

                        {error}

                    </div>
                )}

                {/* FORM ACTIONS */}

                <div className="flex flex-col justify-end gap-3 sm:flex-row">

                    <button
                        type="button"
                        onClick={() => navigate("/customers")}
                        disabled={loading}
                        className="rounded-lg border app-border app-surface px-6 py-3 text-sm font-semibold app-muted transition hover:opacity-80 disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-7 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Generating Prediction...
                            </>
                        ) : (
                            <>
                                <UserPlus size={18} />
                                Add Customer & Predict
                            </>
                        )}
                    </button>

                </div>

            </form>

            {/* SUCCESSFUL PREDICTION RESULT */}

            {result && (
                <div className="rounded-xl border border-green-300 app-surface p-6 shadow-sm dark:border-green-900">

                    <div className="mb-5 flex items-center gap-3">

                        <div
                            className="rounded-full p-3"
                            style={accentStyle("#16a34a")}
                        >
                            <CheckCircle2 size={24} />
                        </div>

                        <div>
                            <h2
                                className="font-semibold"
                                style={headingStyle}
                            >
                                Customer Added Successfully
                            </h2>

                            <p className="text-sm app-muted">
                                Customer information and prediction saved.
                            </p>
                        </div>

                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                        <div
                            className="rounded-lg p-4"
                            style={{
                                background: "var(--app-bg)"
                            }}
                        >
                            <p className="text-sm app-muted">
                                Customer Name
                            </p>

                            <p
                                className="mt-2 font-semibold"
                                style={headingStyle}
                            >
                                {result.customerName}
                            </p>
                        </div>

                        <div
                            className="rounded-lg p-4"
                            style={{
                                background: "var(--app-bg)"
                            }}
                        >
                            <p className="text-sm app-muted">
                                Company Customer ID
                            </p>

                            <p
                                className="mt-2 font-semibold"
                                style={headingStyle}
                            >
                                {result.customerRef}
                            </p>
                        </div>

                        <div
                            className="rounded-lg p-4"
                            style={{
                                background: "var(--app-bg)"
                            }}
                        >
                            <p className="text-sm app-muted">
                                Prediction Status
                            </p>

                            <p
                                className={`mt-2 font-semibold ${
                                    result.prediction === 1
                                        ? "text-red-600"
                                        : "text-green-600"
                                }`}
                            >
                                {result.status}
                            </p>
                        </div>

                    </div>

                    <div
                        className="mt-4 rounded-lg p-4"
                        style={accentStyle("#2563eb")}
                    >

                        <p className="text-sm">
                            Model-estimated churn probability
                        </p>

                        <p className="mt-1 text-2xl font-bold">
                            {(result.churnProbability * 100).toFixed(2)}%
                        </p>

                        <p className="mt-1 text-xs app-muted">
                            This is the model's estimated probability, not a guarantee that the customer will leave.
                        </p>

                    </div>

                    <div className="mt-5 flex justify-end">

                        <button
                            type="button"
                            onClick={() => navigate("/customers")}
                            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                        >
                            View Customers
                        </button>

                    </div>

                </div>
            )}

        </div>
    );
}

export default AddCustomer;
