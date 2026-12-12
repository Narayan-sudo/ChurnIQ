
import { useState } from "react";
import * as XLSX from "xlsx";
import api from "../services/api";

import {
    Upload,
    FileSpreadsheet,
    FileText,
    X,
    CheckCircle2,
    AlertCircle,
    Users,
    XCircle,
    RefreshCw,
    Activity,
    Loader2
} from "lucide-react";

const REQUIRED_COLUMNS = [
    "customerName",
    "customerRef",
    "CreditScore",
    "Geography",
    "Gender",
    "Age",
    "Tenure",
    "Balance",
    "NumOfProducts",
    "EstimatedSalary"
];

const VALID_GEOGRAPHIES = ["France", "Spain", "Germany"];
const VALID_GENDERS = ["Male", "Female"];

function validateCustomer(customer) {
    const errors = [];
    const values = {};

    if (
        typeof customer.customerName !== "string" ||
        !customer.customerName.trim()
    ) {
        errors.push("Customer name is required");
    }

    if (
        typeof customer.customerRef !== "string" &&
        typeof customer.customerRef !== "number"
    ) {
        errors.push("Customer ID is required");
    }

    const customerRef = String(customer.customerRef ?? "").trim();

    if (!customerRef) {
        errors.push("Customer ID is required");
    }

    const numericFields = [
        "CreditScore",
        "Age",
        "Tenure",
        "Balance",
        "NumOfProducts",
        "EstimatedSalary"
    ];

    numericFields.forEach((field) => {
        const value = customer[field];

        if (value === "" || value === null || value === undefined) {
            errors.push(`${field} is required`);
            return;
        }

        const converted = Number(value);

        if (!Number.isFinite(converted)) {
            errors.push(`${field} must be a valid number`);
            return;
        }

        values[field] = converted;
    });

    if (values.CreditScore !== undefined) {
        if (
            !Number.isInteger(values.CreditScore) ||
            values.CreditScore < 300 ||
            values.CreditScore > 850
        ) {
            errors.push("CreditScore must be an integer between 300 and 850");
        }
    }

    if (values.Age !== undefined) {
        if (
            !Number.isInteger(values.Age) ||
            values.Age < 1 ||
            values.Age > 100
        ) {
            errors.push("Age must be an integer between 1 and 100");
        }
    }

    if (values.Tenure !== undefined) {
        if (
            !Number.isInteger(values.Tenure) ||
            values.Tenure < 0 ||
            values.Tenure > 10
        ) {
            errors.push("Tenure must be an integer between 0 and 10");
        }
    }

    if (values.Balance !== undefined && values.Balance < 0) {
        errors.push("Balance cannot be negative");
    }

    if (values.NumOfProducts !== undefined) {
        if (
            !Number.isInteger(values.NumOfProducts) ||
            values.NumOfProducts < 1 ||
            values.NumOfProducts > 4
        ) {
            errors.push("NumOfProducts must be an integer between 1 and 4");
        }
    }

    if (
        values.EstimatedSalary !== undefined &&
        values.EstimatedSalary < 0
    ) {
        errors.push("EstimatedSalary cannot be negative");
    }

    if (!VALID_GEOGRAPHIES.includes(customer.Geography)) {
        errors.push("Geography must be France, Spain, or Germany");
    }

    if (!VALID_GENDERS.includes(customer.Gender)) {
        errors.push("Gender must be Male or Female");
    }

    return {
        isValid: errors.length === 0,
        errors,
        data: {
            ...customer,
            customerName:
                typeof customer.customerName === "string"
                    ? customer.customerName.trim()
                    : "",
            customerRef: customerRef.toUpperCase(),
            ...values
        }
    };
}

function BulkUpload() {
    const [file, setFile] = useState(null);
    const [customers, setCustomers] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [results, setResults] = useState(null);

    const validCustomers = customers.filter(
        (customer) => customer.isValid
    );

    const invalidCustomers = customers.filter(
        (customer) => !customer.isValid
    );

    const successfulResults = results?.results?.filter(
        (item) => item.success
    ) || [];

    const failedResults = results?.results?.filter(
        (item) => !item.success
    ) || [];

    // THEME-AWARE STYLING

    const cardClass =
        "rounded-xl border app-border app-surface shadow-sm";

    const headingStyle = {
        color: "var(--text-primary)"
    };

    const mutedStyle = {
        color: "var(--text-secondary)"
    };

    const tableHeaderStyle = {
        background: "var(--app-bg)",
        color: "var(--text-secondary)"
    };

    const accentStyle = (color) => ({
        background: `color-mix(in srgb, var(--surface) 88%, ${color} 12%)`,
        color
    });

    const statusStyle = (color) => ({
        background: `color-mix(in srgb, var(--surface) 88%, ${color} 12%)`,
        color
    });

    // READ AND VALIDATE FILE

    const handleFileUpload = (event) => {
        const selectedFile = event.target.files?.[0];

        if (!selectedFile) return;

        setError("");
        setCustomers([]);
        setFile(null);
        setResults(null);
        setLoading(true);

        const extension = selectedFile.name
            .split(".")
            .pop()
            .toLowerCase();

        if (!["xlsx", "xls", "csv"].includes(extension)) {
            setError("Please upload a CSV or Excel file.");
            setLoading(false);
            event.target.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const workbook = XLSX.read(e.target.result, {
                    type: "array"
                });

                const firstSheet =
                    workbook.Sheets[workbook.SheetNames[0]];

                const data = XLSX.utils.sheet_to_json(firstSheet, {
                    defval: ""
                });

                if (data.length === 0) {
                    throw new Error(
                        "The uploaded file contains no customer records."
                    );
                }

                const columns = Object.keys(data[0]);

                const missingColumns = REQUIRED_COLUMNS.filter(
                    (column) => !columns.includes(column)
                );

                if (missingColumns.length > 0) {
                    throw new Error(
                        `Missing required columns: ${missingColumns.join(", ")}`
                    );
                }

                // First pass: validate individual records.
                const validatedCustomers = data.map(
                    (customer, index) => {
                        const validation = validateCustomer(customer);

                        return {
                            ...validation.data,
                            rowNumber: index + 2,
                            isValid: validation.isValid,
                            errors: validation.errors
                        };
                    }
                );

                // Second pass: detect duplicate IDs within this file.
                const customerIdRows = new Map();

                validatedCustomers.forEach((customer) => {
                    if (!customer.customerRef) return;

                    const normalizedId =
                        customer.customerRef.toUpperCase();

                    if (!customerIdRows.has(normalizedId)) {
                        customerIdRows.set(normalizedId, []);
                    }

                    customerIdRows.get(normalizedId).push(customer);
                });

                customerIdRows.forEach((records) => {
                    if (records.length > 1) {
                        records.forEach((customer) => {
                            customer.isValid = false;
                            customer.errors.push(
                                "Duplicate Customer ID in uploaded spreadsheet"
                            );
                        });
                    }
                });

                setFile(selectedFile);
                setCustomers(validatedCustomers);

            } catch (err) {
                setError(
                    err.message ||
                    "Unable to read the uploaded file."
                );
            } finally {
                setLoading(false);
            }
        };

        reader.onerror = () => {
            setError("Unable to read this file.");
            setLoading(false);
        };

        reader.readAsArrayBuffer(selectedFile);
        event.target.value = "";
    };

    // SUBMIT VALID RECORDS FOR PREDICTION

    const handleBulkPrediction = async () => {
        if (validCustomers.length === 0) {
            setError("There are no valid customer records to process.");
            return;
        }

        setProcessing(true);
        setError("");
        setResults(null);

        const payload = {
            customers: validCustomers.map((customer) => ({
                customerName: customer.customerName,
                customerRef: customer.customerRef,
                rowNumber: customer.rowNumber,
                CreditScore: customer.CreditScore,
                Geography: customer.Geography,
                Gender: customer.Gender,
                Age: customer.Age,
                Tenure: customer.Tenure,
                Balance: customer.Balance,
                NumOfProducts: customer.NumOfProducts,
                EstimatedSalary: customer.EstimatedSalary
            }))
        };

        try {
            const response = await api.post(
                "/predict/bulk",
                payload
            );

            setResults(response.data);

        } catch (err) {
            console.error("Bulk prediction error:", err);

            setError(
                err.response?.data?.error ||
                err.response?.data?.message ||
                "Unable to process bulk predictions. Please try again."
            );
        } finally {
            setProcessing(false);
        }
    };

    // RESET

    const removeFile = () => {
        setFile(null);
        setCustomers([]);
        setError("");
        setResults(null);
    };

    return (
        <div className="space-y-6">

            {/* PAGE HEADING */}

            <div>
                <h1
                    className="text-2xl font-bold"
                    style={headingStyle}
                >
                    Bulk Customer Upload
                </h1>

                <p className="mt-1 text-sm app-muted">
                    Upload customer spreadsheets and generate churn predictions in bulk.
                </p>
            </div>

            {/* REQUIRED SPREADSHEET FORMAT */}

            <div
                className="rounded-xl border p-5"
                style={{
                    ...accentStyle("#2563eb"),
                    borderColor: "color-mix(in srgb, #2563eb 25%, var(--border-color))"
                }}
            >
                <div className="flex items-start gap-3">

                    <FileSpreadsheet
                        size={22}
                        className="mt-0.5 shrink-0"
                    />

                    <div>
                        <h3 className="font-semibold">
                            Required Spreadsheet Columns
                        </h3>

                        <p className="mt-1 text-sm">
                            Your spreadsheet must contain all ten columns.
                            Customer name and company Customer ID are mandatory.
                        </p>

                        <p className="mt-3 break-words text-xs font-medium leading-6">
                            {REQUIRED_COLUMNS.join(", ")}
                        </p>
                    </div>

                </div>
            </div>

            {/* UPLOAD AREA */}

            <div className={`${cardClass} p-8`}>

                <div
                    className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center"
                    style={{
                        borderColor: "var(--border-color)",
                        background: "var(--app-bg)"
                    }}
                >

                    <div
                        className="mb-4 rounded-full p-4"
                        style={accentStyle("#2563eb")}
                    >
                        <Upload size={30} />
                    </div>

                    <h2
                        className="text-lg font-semibold"
                        style={headingStyle}
                    >
                        Upload Customer Spreadsheet
                    </h2>

                    <p className="mt-2 max-w-md text-sm app-muted">
                        Select a CSV or Excel file containing your customer information.
                    </p>

                    <label
                        htmlFor="customer-file"
                        className="mt-6 flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                        <Upload size={18} />
                        Choose File
                    </label>

                    <input
                        id="customer-file"
                        type="file"
                        accept=".csv,.xlsx,.xls"
                        className="hidden"
                        onChange={handleFileUpload}
                    />

                    <p className="mt-4 text-xs app-muted">
                        Supported formats: CSV, XLSX, XLS
                    </p>

                </div>

                {loading && (
                    <div className="mt-5 flex items-center justify-center gap-2 text-sm text-blue-600">
                        <Loader2 size={17} className="animate-spin" />
                        Reading and validating your spreadsheet...
                    </div>
                )}

                {error && (
                    <div className="mt-5 flex items-start gap-3 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                        <AlertCircle size={19} className="mt-0.5 shrink-0" />
                        {error}
                    </div>
                )}

                {/* SELECTED FILE */}

                {file && (
                    <div
                        className="mt-6 flex flex-col justify-between gap-4 rounded-xl border p-4 sm:flex-row sm:items-center"
                        style={{
                            borderColor: "color-mix(in srgb, #16a34a 30%, var(--border-color))",
                            background: "color-mix(in srgb, var(--surface) 90%, #16a34a 10%)"
                        }}
                    >

                        <div className="flex items-center gap-3">

                            <div
                                className="rounded-lg p-3"
                                style={accentStyle("#16a34a")}
                            >
                                {file.name.toLowerCase().endsWith(".csv") ? (
                                    <FileText size={23} />
                                ) : (
                                    <FileSpreadsheet size={23} />
                                )}
                            </div>

                            <div>
                                <p
                                    className="font-semibold"
                                    style={headingStyle}
                                >
                                    {file.name}
                                </p>

                                <p className="text-xs app-muted">
                                    {(file.size / 1024).toFixed(2)} KB
                                </p>
                            </div>

                        </div>

                        <button
                            type="button"
                            onClick={removeFile}
                            disabled={processing}
                            className="flex items-center gap-2 text-sm font-medium text-red-600 transition hover:text-red-700 disabled:opacity-50"
                        >
                            <X size={17} />
                            Remove File
                        </button>

                    </div>
                )}

            </div>

            {/* VALIDATION STATISTICS */}

            {customers.length > 0 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

                    <div className={`${cardClass} p-5`}>
                        <div className="flex items-center gap-3">
                            <Users className="text-blue-600" size={22} />
                            <p className="text-sm app-muted">
                                Total Records
                            </p>
                        </div>

                        <p
                            className="mt-3 text-2xl font-bold"
                            style={headingStyle}
                        >
                            {customers.length}
                        </p>
                    </div>

                    <div className={`${cardClass} p-5`}>
                        <div className="flex items-center gap-3">
                            <CheckCircle2 className="text-green-600" size={22} />
                            <p className="text-sm app-muted">
                                Valid Records
                            </p>
                        </div>

                        <p className="mt-3 text-2xl font-bold text-green-600">
                            {validCustomers.length}
                        </p>
                    </div>

                    <div className={`${cardClass} p-5`}>
                        <div className="flex items-center gap-3">
                            <XCircle className="text-red-600" size={22} />
                            <p className="text-sm app-muted">
                                Invalid Records
                            </p>
                        </div>

                        <p className="mt-3 text-2xl font-bold text-red-600">
                            {invalidCustomers.length}
                        </p>
                    </div>

                    <div className={`${cardClass} p-5`}>
                        <div className="flex items-center gap-3">
                            <FileSpreadsheet className="text-purple-600" size={22} />
                            <p className="text-sm app-muted">
                                File Size
                            </p>
                        </div>

                        <p
                            className="mt-3 text-2xl font-bold"
                            style={headingStyle}
                        >
                            {(file.size / 1024).toFixed(2)} KB
                        </p>
                    </div>

                </div>
            )}

            {/* VALIDATION SUMMARY */}

            {customers.length > 0 && (
                <div className={`${cardClass} p-5`}>

                    <div className="flex items-center gap-3">

                        {invalidCustomers.length === 0 ? (
                            <CheckCircle2 className="text-green-600" size={22} />
                        ) : (
                            <AlertCircle className="text-amber-600" size={22} />
                        )}

                        <div>
                            <h2
                                className="font-semibold"
                                style={headingStyle}
                            >
                                Validation Summary
                            </h2>

                            <p className="text-sm app-muted">
                                {invalidCustomers.length === 0
                                    ? "All records passed the current validation checks."
                                    : `${invalidCustomers.length} record(s) need correction.`}
                            </p>
                        </div>

                    </div>

                </div>
            )}

            {/* CUSTOMER PREVIEW TABLE */}

            {customers.length > 0 && (
                <div className={`${cardClass} overflow-hidden`}>

                    <div className="border-b app-border px-6 py-5">
                        <h2
                            className="font-semibold"
                            style={headingStyle}
                        >
                            Customer Data Preview
                        </h2>

                        <p className="mt-1 text-sm app-muted">
                            Showing the first 10 records.
                        </p>
                    </div>

                    <div className="overflow-x-auto">

                        <table className="w-full min-w-[1100px] text-left text-sm">

                            <thead style={tableHeaderStyle}>
                                <tr className="text-xs uppercase">
                                    <th className="px-5 py-4">Row</th>
                                    <th className="px-5 py-4">Customer Name</th>
                                    <th className="px-5 py-4">Customer ID</th>
                                    <th className="px-5 py-4">Credit Score</th>
                                    <th className="px-5 py-4">Geography</th>
                                    <th className="px-5 py-4">Gender</th>
                                    <th className="px-5 py-4">Age</th>
                                    <th className="px-5 py-4">Tenure</th>
                                    <th className="px-5 py-4">Balance</th>
                                    <th className="px-5 py-4">Products</th>
                                    <th className="px-5 py-4">Salary</th>
                                    <th className="px-5 py-4">Validation</th>
                                </tr>
                            </thead>

                            <tbody>
                                {customers.slice(0, 10).map((customer) => (
                                    <tr
                                        key={customer.rowNumber}
                                        className="border-b app-border transition hover:opacity-80"
                                    >
                                        <td className="px-5 py-4 app-muted">
                                            {customer.rowNumber}
                                        </td>

                                        <td className="px-5 py-4 font-medium" style={headingStyle}>
                                            {customer.customerName || "—"}
                                        </td>

                                        <td className="px-5 py-4">
                                            {customer.customerRef || "—"}
                                        </td>

                                        <td className="px-5 py-4">
                                            {customer.CreditScore}
                                        </td>

                                        <td className="px-5 py-4">
                                            {customer.Geography}
                                        </td>

                                        <td className="px-5 py-4">
                                            {customer.Gender}
                                        </td>

                                        <td className="px-5 py-4">
                                            {customer.Age}
                                        </td>

                                        <td className="px-5 py-4">
                                            {customer.Tenure}
                                        </td>

                                        <td className="px-5 py-4">
                                            {customer.Balance}
                                        </td>

                                        <td className="px-5 py-4">
                                            {customer.NumOfProducts}
                                        </td>

                                        <td className="px-5 py-4">
                                            {customer.EstimatedSalary}
                                        </td>

                                        <td className="px-5 py-4">
                                            {customer.isValid ? (
                                                <span
                                                    className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium"
                                                    style={statusStyle("#16a34a")}
                                                >
                                                    <CheckCircle2 size={13} />
                                                    Valid
                                                </span>
                                            ) : (
                                                <span
                                                    className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium"
                                                    style={statusStyle("#dc2626")}
                                                >
                                                    <XCircle size={13} />
                                                    Invalid
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>

                        </table>

                    </div>

                    {/* VALIDATION ERRORS */}

                    {invalidCustomers.length > 0 && (
                        <div className="border-t app-border p-6">

                            <h3 className="mb-4 font-semibold text-red-600">
                                Records Requiring Correction
                            </h3>

                            <div className="space-y-3">

                                {invalidCustomers.slice(0, 20).map((customer) => (
                                    <div
                                        key={customer.rowNumber}
                                        className="rounded-lg border border-red-300 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/30"
                                    >
                                        <p
                                            className="mb-2 text-sm font-semibold"
                                            style={headingStyle}
                                        >
                                            Spreadsheet Row {customer.rowNumber}
                                            {customer.customerName
                                                ? ` — ${customer.customerName}`
                                                : ""}
                                        </p>

                                        <ul className="list-inside list-disc space-y-1 text-sm text-red-700 dark:text-red-300">
                                            {customer.errors.map((message, index) => (
                                                <li key={index}>{message}</li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}

                                {invalidCustomers.length > 20 && (
                                    <p className="text-sm app-muted">
                                        Showing 20 of {invalidCustomers.length} invalid records.
                                    </p>
                                )}

                            </div>

                        </div>
                    )}

                    {/* PREDICT BUTTON */}

                    {!results && (
                        <div className="flex flex-col justify-between gap-4 border-t app-border p-6 sm:flex-row sm:items-center">

                            <p className="text-sm app-muted">
                                {validCustomers.length} valid record(s) ready for prediction.
                            </p>

                            <button
                                type="button"
                                onClick={handleBulkPrediction}
                                disabled={processing || validCustomers.length === 0}
                                className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {processing ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Processing Customers...
                                    </>
                                ) : (
                                    <>
                                        <Activity size={18} />
                                        Generate Bulk Predictions
                                    </>
                                )}
                            </button>

                        </div>
                    )}

                </div>
            )}

            {/* PREDICTION RESULTS */}

            {results && (
                <div className="space-y-5">

                    {/* SUMMARY */}

                    <div className={`${cardClass} p-6`}>

                        <h2
                            className="mb-5 text-lg font-semibold"
                            style={headingStyle}
                        >
                            Bulk Prediction Summary
                        </h2>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                            <div
                                className="rounded-xl p-5"
                                style={{ background: "var(--app-bg)" }}
                            >
                                <p className="text-sm app-muted">
                                    Processed
                                </p>

                                <p
                                    className="mt-2 text-2xl font-bold"
                                    style={headingStyle}
                                >
                                    {results.totalRecords}
                                </p>
                            </div>

                            <div
                                className="rounded-xl p-5"
                                style={statusStyle("#16a34a")}
                            >
                                <p className="text-sm">
                                    Successful
                                </p>

                                <p className="mt-2 text-2xl font-bold">
                                    {results.successful}
                                </p>
                            </div>

                            <div
                                className="rounded-xl p-5"
                                style={statusStyle("#dc2626")}
                            >
                                <p className="text-sm">
                                    Failed
                                </p>

                                <p className="mt-2 text-2xl font-bold">
                                    {results.failed}
                                </p>
                            </div>

                        </div>

                    </div>

                    {/* INDIVIDUAL RESULTS TABLE */}

                    <div className={`${cardClass} overflow-hidden`}>

                        <div className="border-b app-border px-6 py-5">
                            <h2
                                className="font-semibold"
                                style={headingStyle}
                            >
                                Individual Prediction Results
                            </h2>

                            <p className="mt-1 text-sm app-muted">
                                Results for each submitted customer record.
                            </p>
                        </div>

                        <div className="overflow-x-auto">

                            <table className="w-full min-w-[750px] text-left text-sm">

                                <thead style={tableHeaderStyle}>
                                    <tr className="text-xs uppercase">
                                        <th className="px-5 py-4">Row</th>
                                        <th className="px-5 py-4">Customer Name</th>
                                        <th className="px-5 py-4">Customer ID</th>
                                        <th className="px-5 py-4">Prediction</th>
                                        <th className="px-5 py-4">Churn Probability</th>
                                        <th className="px-5 py-4">Result</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {results.results.map((item, index) => (
                                        <tr
                                            key={`${item.rowNumber}-${index}`}
                                            className="border-b app-border"
                                        >

                                            <td className="px-5 py-4">
                                                {item.rowNumber}
                                            </td>

                                            <td
                                                className="px-5 py-4 font-medium"
                                                style={headingStyle}
                                            >
                                                {item.customerName || "—"}
                                            </td>

                                            <td className="px-5 py-4">
                                                {item.customerRef || "—"}
                                            </td>

                                            <td className="px-5 py-4">
                                                {item.success ? (
                                                    <span
                                                        className={
                                                            item.prediction === 1
                                                                ? "font-semibold text-red-600"
                                                                : "font-semibold text-green-600"
                                                        }
                                                    >
                                                        {item.status}
                                                    </span>
                                                ) : (
                                                    "—"
                                                )}
                                            </td>

                                            <td className="px-5 py-4">
                                                {item.success
                                                    ? `${(item.churnProbability * 100).toFixed(2)}%`
                                                    : "—"}
                                            </td>

                                            <td className="px-5 py-4">
                                                {item.success ? (
                                                    <span
                                                        className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium"
                                                        style={statusStyle("#16a34a")}
                                                    >
                                                        <CheckCircle2 size={13} />
                                                        Saved
                                                    </span>
                                                ) : (
                                                    <span
                                                        className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium"
                                                        style={statusStyle("#dc2626")}
                                                    >
                                                        <XCircle size={13} />
                                                        Failed
                                                    </span>
                                                )}
                                            </td>

                                        </tr>
                                    ))}

                                </tbody>

                            </table>

                        </div>

                        {/* FAILED ROW DETAILS */}

                        {failedResults.length > 0 && (
                            <div className="border-t app-border p-6">

                                <h3 className="mb-3 font-semibold text-red-600">
                                    Failed Records
                                </h3>

                                <div className="space-y-2">

                                    {failedResults.map((item, index) => (
                                        <div
                                            key={`${item.rowNumber}-${index}`}
                                            className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm dark:border-red-900 dark:bg-red-950/30"
                                        >
                                            <p
                                                className="font-semibold"
                                                style={headingStyle}
                                            >
                                                Spreadsheet Row {item.rowNumber}
                                                {item.customerName
                                                    ? ` — ${item.customerName}`
                                                    : ""}
                                            </p>

                                            <p className="mt-1 text-red-700 dark:text-red-300">
                                                {item.error}
                                            </p>
                                        </div>
                                    ))}

                                </div>

                            </div>
                        )}

                        {/* UPLOAD ANOTHER FILE */}

                        <div className="flex justify-end border-t app-border p-5">

                            <button
                                type="button"
                                onClick={removeFile}
                                className="flex items-center gap-2 rounded-lg border app-border px-5 py-2.5 text-sm font-medium app-muted transition hover:opacity-80"
                            >
                                <RefreshCw size={17} />
                                Upload Another File
                            </button>

                        </div>

                    </div>

                </div>
            )}

        </div>
    );
}

export default BulkUpload;
