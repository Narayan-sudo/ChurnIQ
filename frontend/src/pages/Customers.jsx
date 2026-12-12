
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Search,
    UserPlus,
    ChevronLeft,
    ChevronRight,
    Users,
    Filter,
    X,
    Trash2
} from "lucide-react";

import api from "../services/api";

function Customers() {
    const navigate = useNavigate();

    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Deletion state
    const [deletingId, setDeletingId] = useState(null);

    // Pagination
    const [page, setPage] = useState(1);
    const [limit] = useState(10);
    const [totalCustomers, setTotalCustomers] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    // Filter inputs
    const [searchInput, setSearchInput] = useState("");
    const [geographyInput, setGeographyInput] = useState("");
    const [genderInput, setGenderInput] = useState("");
    const [minAgeInput, setMinAgeInput] = useState("");
    const [maxAgeInput, setMaxAgeInput] = useState("");

    // Applied filters
    const [filters, setFilters] = useState({
        search: "",
        geography: "",
        gender: "",
        minAge: "",
        maxAge: ""
    });

    // Fetch customers
    const fetchCustomers = async () => {
        try {
            setLoading(true);
            setError("");

            const params = new URLSearchParams();

            params.append("page", page);
            params.append("limit", limit);

            Object.entries(filters).forEach(([key, value]) => {
                if (value !== "") {
                    params.append(key, value);
                }
            });

            const response = await api.get(
                `/customers?${params.toString()}`
            );

            const data = response.data;

            setCustomers(data.customers || []);

            setTotalCustomers(
                data.pagination?.totalCustomers ??
                data.totalCustomers ??
                data.total ??
                0
            );

            const calculatedPages = Math.ceil(
                (
                    data.pagination?.totalCustomers ??
                    data.totalCustomers ??
                    data.total ??
                    0
                ) / limit
            );

            setTotalPages(
                data.pagination?.totalPages ??
                data.totalPages ??
                data.pages ??
                Math.max(1, calculatedPages)
            );

        } catch (err) {
            console.error("Customer fetching error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load customers. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, [page, filters]);

    // Apply filters
    const handleApplyFilters = () => {
        setPage(1);

        setFilters({
            search: searchInput.trim(),
            geography: geographyInput,
            gender: genderInput,
            minAge: minAgeInput,
            maxAge: maxAgeInput
        });
    };

    // Clear filters
    const handleClearFilters = () => {
        setSearchInput("");
        setGeographyInput("");
        setGenderInput("");
        setMinAgeInput("");
        setMaxAgeInput("");

        setPage(1);

        setFilters({
            search: "",
            geography: "",
            gender: "",
            minAge: "",
            maxAge: ""
        });
    };

    // Open customer details
    const openCustomer = (customerId) => {
        navigate(`/customers/${customerId}`);
    };

    // Delete customer
    const handleDeleteCustomer = async (customer) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${customer.customerName} (${customer.customerRef})?\n\nTheir associated prediction history will also be deleted. This action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            setDeletingId(customer._id);
            setError("");

            await api.delete(`/customers/${customer._id}`);

            // If the last customer on this page is deleted,
            // move to the previous page.
            if (customers.length === 1 && page > 1) {
                setPage((previous) => previous - 1);
            } else {
                await fetchCustomers();
            }

        } catch (err) {
            console.error("Customer deletion error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to delete customer. Please try again."
            );

        } finally {
            setDeletingId(null);
        }
    };

    const inputClass =
        "w-full rounded-lg border app-border app-surface px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

    const labelClass =
        "mb-2 block text-sm font-medium app-muted";

    const primaryTextStyle = {
        color: "var(--text-primary)"
    };

    return (
        <div className="space-y-6 min-w-0">

            {/* Page Heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                <div>
                    <h1
                        className="text-2xl font-bold"
                        style={primaryTextStyle}
                    >
                        Customers
                    </h1>

                    <p className="mt-1 text-sm app-muted">
                        Manage and explore your customer records.
                    </p>
                </div>

                <button
                    onClick={() => navigate("/customers/new")}
                    className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                    <UserPlus size={18} />
                    Add Customer
                </button>

            </div>

            {/* Customer Statistics */}
            <div className="rounded-xl border app-border app-surface p-5 shadow-sm">

                <div className="flex items-center gap-4">

                    <div className="rounded-xl bg-blue-100 p-3 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                        <Users size={24} />
                    </div>

                    <div>
                        <p className="text-sm app-muted">
                            Total Registered Customers
                        </p>

                        <p
                            className="text-2xl font-bold"
                            style={primaryTextStyle}
                        >
                            {totalCustomers.toLocaleString()}
                        </p>
                    </div>

                </div>

            </div>

            {/* Filters */}
            <div className="rounded-xl border app-border app-surface p-6 shadow-sm">

                <div className="mb-5 flex items-center gap-2">
                    <Filter size={19} className="text-blue-600" />

                    <h2
                        className="font-semibold"
                        style={primaryTextStyle}
                    >
                        Search and Filter Customers
                    </h2>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

                    {/* Search */}
                    <div>
                        <label className={labelClass}>
                            Search
                        </label>

                        <div className="relative">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 app-muted"
                            />

                            <input
                                type="text"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        handleApplyFilters();
                                    }
                                }}
                                placeholder="Name, customer ID, geography..."
                                className={`${inputClass} pl-10`}
                                style={primaryTextStyle}
                            />
                        </div>
                    </div>

                    {/* Geography */}
                    <div>
                        <label className={labelClass}>
                            Geography
                        </label>

                        <select
                            value={geographyInput}
                            onChange={(e) => setGeographyInput(e.target.value)}
                            className={inputClass}
                            style={primaryTextStyle}
                        >
                            <option value="">All Geographies</option>
                            <option value="France">France</option>
                            <option value="Spain">Spain</option>
                            <option value="Germany">Germany</option>
                        </select>
                    </div>

                    {/* Gender */}
                    <div>
                        <label className={labelClass}>
                            Gender
                        </label>

                        <select
                            value={genderInput}
                            onChange={(e) => setGenderInput(e.target.value)}
                            className={inputClass}
                            style={primaryTextStyle}
                        >
                            <option value="">All Genders</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                        </select>
                    </div>

                    {/* Minimum Age */}
                    <div>
                        <label className={labelClass}>
                            Minimum Age
                        </label>

                        <input
                            type="number"
                            min="1"
                            max="100"
                            value={minAgeInput}
                            onChange={(e) => setMinAgeInput(e.target.value)}
                            placeholder="Minimum age"
                            className={inputClass}
                            style={primaryTextStyle}
                        />
                    </div>

                    {/* Maximum Age */}
                    <div>
                        <label className={labelClass}>
                            Maximum Age
                        </label>

                        <input
                            type="number"
                            min="1"
                            max="100"
                            value={maxAgeInput}
                            onChange={(e) => setMaxAgeInput(e.target.value)}
                            placeholder="Maximum age"
                            className={inputClass}
                            style={primaryTextStyle}
                        />
                    </div>

                </div>

                <div className="mt-5 flex flex-wrap gap-3">

                    <button
                        onClick={handleApplyFilters}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
                    >
                        <Search size={16} />
                        Apply Filters
                    </button>

                    <button
                        onClick={handleClearFilters}
                        className="flex items-center gap-2 rounded-lg border app-border px-5 py-2.5 text-sm font-medium app-muted transition hover:bg-slate-100 dark:hover:bg-slate-700"
                    >
                        <X size={16} />
                        Clear Filters
                    </button>

                </div>

            </div>

            {/* Customer Table */}
            <div className="overflow-hidden rounded-xl border app-border app-surface shadow-sm">

                <div className="border-b app-border px-6 py-5">
                    <h2
                        className="font-semibold"
                        style={primaryTextStyle}
                    >
                        Customer Records
                    </h2>

                    <p className="mt-1 text-sm app-muted">
                        Showing {customers.length} customers on this page
                    </p>
                </div>

                {loading ? (

                    <div className="p-12 text-center text-sm app-muted">
                        Loading customers...
                    </div>

                ) : error ? (

                    <div className="p-8 text-center">
                        <p className="text-sm text-red-500">
                            {error}
                        </p>

                        <button
                            onClick={fetchCustomers}
                            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
                        >
                            Try Again
                        </button>
                    </div>

                ) : customers.length === 0 ? (

                    <div className="p-12 text-center">

                        <Users
                            size={36}
                            className="mx-auto mb-3 app-muted"
                        />

                        <p
                            className="font-medium"
                            style={primaryTextStyle}
                        >
                            No customers found
                        </p>

                        <p className="mt-1 text-sm app-muted">
                            Try changing your filters or add a new customer.
                        </p>

                        <button
                            onClick={() => navigate("/customers/new")}
                            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                        >
                            Add Customer
                        </button>

                    </div>

                ) : (

                    <div className="max-w-full overflow-x-auto">

                        <table className="w-full min-w-[1150px] text-left text-sm">

                            <thead
                                className="border-b app-border text-xs uppercase tracking-wide"
                                style={{
                                    background: "var(--app-bg)",
                                    color: "var(--text-secondary)"
                                }}
                            >
                                <tr>
                                    <th className="px-6 py-4 font-semibold">
                                        Customer Name
                                    </th>

                                    <th className="px-6 py-4 font-semibold">
                                        Customer ID
                                    </th>

                                    <th className="px-6 py-4 font-semibold">
                                        Credit Score
                                    </th>

                                    <th className="px-6 py-4 font-semibold">
                                        Geography
                                    </th>

                                    <th className="px-6 py-4 font-semibold">
                                        Gender
                                    </th>

                                    <th className="px-6 py-4 font-semibold">
                                        Age
                                    </th>

                                    <th className="px-6 py-4 font-semibold">
                                        Tenure
                                    </th>

                                    <th className="px-6 py-4 font-semibold">
                                        Balance
                                    </th>

                                    <th className="px-6 py-4 font-semibold">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y app-border">

                                {customers.map((customer) => (

                                    <tr
                                        key={customer._id}
                                        onClick={() => openCustomer(customer._id)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter" || e.key === " ") {
                                                e.preventDefault();
                                                openCustomer(customer._id);
                                            }
                                        }}
                                        tabIndex={0}
                                        role="link"
                                        aria-label={`View details for ${customer.customerName || "customer"}`}
                                        className="cursor-pointer transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 dark:hover:bg-slate-700/50"
                                    >

                                        <td
                                            className="whitespace-nowrap px-6 py-4 font-medium"
                                            style={primaryTextStyle}
                                        >
                                            {customer.customerName || "Unnamed"}
                                        </td>

                                        <td className="whitespace-nowrap px-6 py-4 app-muted">
                                            {customer.customerRef || customer._id}
                                        </td>

                                        <td className="px-6 py-4 app-muted">
                                            {customer.CreditScore}
                                        </td>

                                        <td className="px-6 py-4 app-muted">
                                            {customer.Geography}
                                        </td>

                                        <td className="px-6 py-4 app-muted">
                                            {customer.Gender}
                                        </td>

                                        <td className="px-6 py-4 app-muted">
                                            {customer.Age}
                                        </td>

                                        <td className="px-6 py-4 app-muted">
                                            {customer.Tenure} years
                                        </td>

                                        <td className="whitespace-nowrap px-6 py-4 app-muted">
                                            {Number(customer.Balance).toLocaleString(
                                                "en-IN",
                                                {
                                                    style: "currency",
                                                    currency: "INR",
                                                    maximumFractionDigits: 0
                                                }
                                            )}
                                        </td>

                                        {/* Delete Action */}
                                        <td className="px-6 py-4">
                                            <button
                                                type="button"
                                                disabled={deletingId === customer._id}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteCustomer(customer);
                                                }}
                                                className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900 dark:hover:bg-red-950"
                                                aria-label={`Delete ${customer.customerName}`}
                                            >
                                                <Trash2 size={15} />

                                                {deletingId === customer._id
                                                    ? "Deleting..."
                                                    : "Delete"}
                                            </button>
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

                {/* Pagination */}
                {!loading && !error && customers.length > 0 && (

                    <div className="flex flex-col items-center justify-between gap-4 border-t app-border px-6 py-4 sm:flex-row">

                        <p className="text-sm app-muted">
                            Page {page} of {totalPages}
                        </p>

                        <div className="flex items-center gap-2">

                            <button
                                disabled={page <= 1}
                                onClick={() => setPage((previous) => previous - 1)}
                                className="flex items-center gap-1 rounded-lg border app-border px-3 py-2 text-sm app-muted transition hover:bg-slate-100 dark:hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={16} />
                                Previous
                            </button>

                            <button
                                disabled={page >= totalPages}
                                onClick={() => setPage((previous) => previous + 1)}
                                className="flex items-center gap-1 rounded-lg border app-border px-3 py-2 text-sm app-muted transition hover:bg-slate-100 dark:hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next
                                <ChevronRight size={16} />
                            </button>

                        </div>

                    </div>

                )}

            </div>

        </div>
    );
}

export default Customers;
