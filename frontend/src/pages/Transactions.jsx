import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import { Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";

// const incomeCategories = [
//   "Salary",
//   "Freelance",
//   "Business Income",
//   "Investment Returns",
//   "Rental Income",
//   "Interest",
//   "Gifts",
//   "Refunds",
//   "Other Income",
// ];

// const expenseCategories = [
//   "Food & Dining",
//   "Groceries",
//   "Fuel",
//   "Transportation",
//   "Rent & Housing",
//   "Utilities",
//   "Healthcare",
//   "Shopping",
//   "Entertainment",
//   "Education",
//   "Travel",
//   "Personal Care",
//   "Subscriptions",
//   "Other Expense",
// ];

// const categories =
//   form.type === "income" ? incomeCategories : expenseCategories;

const initialForm = {
  type: "expense",
  amount: "",
  category: "Food",
  note: "",
  date: new Date().toISOString().slice(0, 10),
};

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState(initialForm);

  const incomeCategories = [
  "Salary",
  "Freelance",
  "Business Income",
  "Investment Returns",
  "Rental Income",
  "Interest",
  "Gifts",
  "Refunds",
  "Other Income",
];

const expenseCategories = [
  "Food & Dining",
  "Groceries",
  "Fuel",
  "Transportation",
  "Rent & Housing",
  "Utilities",
  "Healthcare",
  "Shopping",
  "Entertainment",
  "Education",
  "Travel",
  "Personal Care",
  "Subscriptions",
  "Other Expense",
];

const categories =
  form.type === "income" ? incomeCategories : expenseCategories;

  const [editingId, setEditingId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const [pageSize, setPageSize] = useState(5);

  const [filters, setFilters] = useState({
    type: "",
    category: "",
    startDate: "",
    endDate: "",
  });

  const [sortConfig, setSortConfig] = useState({
    key: "date",
    direction: "desc",
  });

  const handleSort = (key) => {
    setSortConfig((previous) => ({
      key,
      direction:
        previous.key === key && previous.direction === "asc" ? "desc" : "asc",
    }));
  };

  const sortedTransactions = useMemo(() => {
    return [...transactions].sort((a, b) => {
      const { key, direction } = sortConfig;
      let comparison = 0;

      if (key === "date") {
        comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
      } else if (key === "amount") {
        comparison = Number(a.amount) - Number(b.amount);
      } else {
        comparison = String(a[key] || "").localeCompare(
          String(b[key] || ""),
          undefined,
          { sensitivity: "base" },
        );
      }

      return direction === "asc" ? comparison : -comparison;
    });
  }, [transactions, sortConfig]);

  const totalPages = Math.ceil(sortedTransactions.length / pageSize);

  const paginatedTransactions = sortedTransactions.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  // Reset to page 1 if the current page becomes invalid.
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    } else if (totalPages === 0 && currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [currentPage, totalPages]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchTransactions = async () => {
    setLoading(true);
    setError("");

    try {
      const params = Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value !== ""),
      );

      const response = await api.get("/transactions", { params });
      const data = response.data;

      setTransactions(Array.isArray(data) ? data : data.transactions || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load transactions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [filters.type, filters.category, filters.startDate, filters.endDate]);

const handleFormChange = (e) => {
  const { name, value } = e.target;

  if (name === "type") {
    setForm((prev) => ({
      ...prev,
      type: value,
      category: value === "income" ? "Salary" : "Food & Dining",
    }));
    return;
  }

  setForm((prev) => ({
    ...prev,
    [name]: value,
  }));
};

  const handleFilterChange = (event) => {
    setFilters({ ...filters, [event.target.name]: event.target.value });
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        ...form,
        amount: Number(form.amount),
      };

      if (editingId) {
        await api.put(`/transactions/${editingId}`, payload);
        setSuccess("Transaction updated successfully.");
      } else {
        await api.post("/transactions", payload);
        setSuccess("Transaction added successfully.");
      }

      resetForm();
      await fetchTransactions();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save transaction.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (transaction) => {
    setEditingId(transaction._id);
    setForm({
      type: transaction.type,
      amount: transaction.amount,
      category: transaction.category,
      note: transaction.note || "",
      date: new Date(transaction.date).toISOString().slice(0, 10),
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?",
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/transactions/${id}`);
      setSuccess("Transaction deleted successfully.");

      if (editingId === id) resetForm();

      await fetchTransactions();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete transaction.");
    }
  };

  const clearFilters = () => {
    setFilters({
      type: "",
      category: "",
      startDate: "",
      endDate: "",
    });
  };

  const exportCSV = () => {
    const headers = ["Date", "Category", "Type", "Note", "Amount"];

    const escapeCSV = (value) => {
      let text = String(value ?? "");

      // Reduce the risk of spreadsheet formula injection.
      if (/^[\s]*[=+\-@]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = sortedTransactions.map((transaction) => [
      new Date(transaction.date).toISOString().slice(0, 10),
      transaction.category,
      transaction.type,
      transaction.note || "",
      Number(transaction.amount),
    ]);

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\r\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `expression-express-transactions-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const formatAmount = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount));

  return (
    <div className="min-h-screen bg-slate-100 md:flex">
      {/* Sidebar */}
      <Sidebar />
      <div className="min-w-0 flex-1">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b bg-white px-6 py-5">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Transaction Management
            </h1>
            <p className="text-sm text-slate-500">
              Add, view, edit and manage your transactions.
            </p>
          </div>

          <Link
            to="/dashboard"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Back to Dashboard
          </Link>
        </header>

        <main className="mx-auto max-w-7xl space-y-8 px-6 py-8">
          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {success && (
            <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {success}
            </p>
          )}

          {/* Add / Edit Form */}
          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="mb-6 text-xl font-bold text-slate-800">
              {editingId ? "Edit Transaction" : "Add New Transaction"}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Transaction Type
                  </label>
                  <select
                    name="type"
                    value={form.type}
                    onChange={handleFormChange}
                    className="w-full rounded-lg border border-slate-300 px-3 py-3"
                  >
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Amount (₹)
                  </label>
                  <input
                    name="amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.amount}
                    onChange={handleFormChange}
                    required
                    placeholder="Enter amount"
                    className="w-full rounded-lg border border-slate-300 px-3 py-3"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Category
                  </label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleFormChange}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-3"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">Date</label>
                  <input
                    name="date"
                    type="date"
                    value={form.date}
                    onChange={handleFormChange}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-3"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium">Note</label>
                  <input
                    name="note"
                    value={form.note}
                    onChange={handleFormChange}
                    placeholder="What was this transaction for?"
                    className="w-full rounded-lg border border-slate-300 px-3 py-3"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Transaction"
                      : "Add Transaction"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-700"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </section>

          {/* Filters */}
          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-slate-800">
                Filter Transactions
              </h2>

              <button
                onClick={clearFilters}
                className="text-sm font-semibold text-indigo-600 hover:underline"
              >
                Clear Filters
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <select
                name="type"
                value={filters.type}
                onChange={handleFilterChange}
                className="rounded-lg border border-slate-300 px-3 py-3"
              >
                <option value="">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>

              <select
                name="category"
                value={filters.category}
                onChange={handleFilterChange}
                className="rounded-lg border border-slate-300 px-3 py-3"
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              <input
                name="startDate"
                type="date"
                value={filters.startDate}
                onChange={handleFilterChange}
                className="rounded-lg border border-slate-300 px-3 py-3"
                aria-label="Start date"
              />

              <input
                name="endDate"
                type="date"
                value={filters.endDate}
                onChange={handleFilterChange}
                min={filters.startDate || undefined}
                className="rounded-lg border border-slate-300 px-3 py-3"
                aria-label="End date"
              />
            </div>
          </section>

          {/* Transaction List */}
          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  All Transactions
                </h2>

                <span className="text-sm text-slate-500">
                  {transactions.length} records
                </span>
              </div>

              <button
                onClick={exportCSV}
                disabled={sortedTransactions.length === 0}
                className="rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                 Export CSV ↓
              </button>
            </div>

            {loading ? (
              <p className="py-10 text-center text-slate-500">
                Loading transactions...
              </p>
            ) : transactions.length === 0 ? (
              <p className="py-10 text-center text-slate-500">
                No transactions found.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[750px] text-left text-sm">
                  <thead className="border-b bg-slate-50 text-slate-600">
                    <tr>
                      <th className="p-4">
                        <button onClick={() => handleSort("date")}>
                          Date{" "}
                          {sortConfig.key === "date" &&
                            (sortConfig.direction === "asc" ? "↑" : "↓")}
                        </button>
                      </th>

                      <th className="p-4">
                        <button onClick={() => handleSort("category")}>
                          Category{" "}
                          {sortConfig.key === "category" &&
                            (sortConfig.direction === "asc" ? "↑" : "↓")}
                        </button>
                      </th>

                      <th className="p-4">
                        <button onClick={() => handleSort("type")}>
                          Type{" "}
                          {sortConfig.key === "type" &&
                            (sortConfig.direction === "asc" ? "↑" : "↓")}
                        </button>
                      </th>

                      <th className="p-4">Note</th>

                      <th className="p-4 text-right">
                        <button onClick={() => handleSort("amount")}>
                          Amount{" "}
                          {sortConfig.key === "amount" &&
                            (sortConfig.direction === "asc" ? "↑" : "↓")}
                        </button>
                      </th>

                      <th className="p-4 text-center">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedTransactions.map((transaction) => (
                      <tr
                        key={transaction._id}
                        className="border-b last:border-0 hover:bg-slate-50"
                      >
                        <td className="p-4">
                          {new Date(transaction.date).toLocaleDateString()}
                        </td>
                        <td className="p-4">{transaction.category}</td>
                        <td className="p-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                              transaction.type === "income"
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {transaction.type}
                          </span>
                        </td>
                        <td className="p-4">{transaction.note || "—"}</td>
                        <td className="p-4 text-right font-semibold">
                          {formatAmount(transaction.amount)}
                        </td>
                        <td className="p-4">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => handleEdit(transaction)}
                              className="rounded-md bg-indigo-50 px-3 py-2 font-medium text-indigo-700 hover:bg-indigo-100"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(transaction._id)}
                              className="rounded-md bg-red-50 px-3 py-2 font-medium text-red-700 hover:bg-red-100"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t pt-5">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <span>Rows per page:</span>

                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="rounded-lg border border-slate-300 px-3 py-2"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                </select>
              </div>

              <p className="text-sm text-slate-500">
                Showing{" "}
                {sortedTransactions.length === 0
                  ? 0
                  : (currentPage - 1) * pageSize + 1}{" "}
                to {Math.min(currentPage * pageSize, sortedTransactions.length)}{" "}
                of {sortedTransactions.length} records
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((page) => page - 1)}
                  disabled={currentPage === 1}
                  className="rounded-lg border px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="text-sm font-medium text-slate-700">
                  {currentPage} / {Math.max(totalPages, 1)}
                </span>

                <button
                  onClick={() => setCurrentPage((page) => page + 1)}
                  disabled={currentPage >= totalPages}
                  className="rounded-lg border px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </section>

          
        </main>
      </div>
    </div>
  );
}
