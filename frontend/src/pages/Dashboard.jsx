
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../services/api";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import SummaryCard from "../components/SummaryCard";
import DashboardCharts from "../components/DashboardCharts";

export default function Dashboard() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await api.get("/transactions");
        const data = response.data;

        setTransactions(
          Array.isArray(data) ? data : data.transactions || []
        );
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load transactions."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  const income = transactions
    .filter((item) => item.type === "income")
    .reduce((total, item) => total + Number(item.amount), 0);

  const expenses = transactions
    .filter((item) => item.type === "expense")
    .reduce((total, item) => total + Number(item.amount), 0);

  const balance = income - expenses;

  const formatAmount = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);

  return (
    <div className="min-h-screen bg-slate-100 md:flex">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="min-w-0 flex-1">

        {/* Navbar */}
        <Navbar />

        <main className="p-4 sm:p-6 lg:p-8">

          {/* Page Heading */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">
                Dashboard Overview
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Track and manage your financial transactions.
              </p>
            </div>

            <Link
              to="/transactions"
              className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              + Add New Transaction
            </Link>
          </div>

          {/* Summary Cards */}
          <section>
            <h2 className="mb-4 text-lg font-bold text-slate-800">
              Transactions Summary
            </h2>

            {loading ? (
              <p className="text-slate-500">Loading summary...</p>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

                <SummaryCard
                  title="Total Income"
                  amount={formatAmount(income)}
                  description="All income transactions"
                  color="green"
                />

                <SummaryCard
                  title="Total Expenses"
                  amount={formatAmount(expenses)}
                  description="All expense transactions"
                  color="red"
                />

                <SummaryCard
                  title="Current Balance"
                  amount={formatAmount(balance)}
                  description="Income minus expenses"
                  color="indigo"
                />

              </div>
            )}
          </section>

          {/* Dashboard Charts */}
{!loading && (
  <DashboardCharts transactions={transactions} />
)}

          {/* Recent Transactions */}
          <section className="mt-8 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Recent Transactions
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Your latest transaction records.
                </p>
              </div>

              <Link
                to="/transactions"
                className="text-sm font-semibold text-indigo-600 hover:underline"
              >
                View All
              </Link>
            </div>

            {error && (
              <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            {loading ? (
              <p className="py-8 text-center text-slate-500">
                Loading transactions...
              </p>
            ) : transactions.length === 0 ? (
              <p className="py-8 text-center text-slate-500">
                No transactions found. Add your first transaction.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-sm">

                  <thead className="border-b bg-slate-50 text-slate-600">
                    <tr>
                      <th className="p-4">Date</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Type</th>
                      <th className="p-4">Note</th>
                      <th className="p-4 text-right">Amount</th>
                    </tr>
                  </thead>

                  <tbody>
                    {transactions.slice(0, 5).map((item) => (
                      <tr
                        key={item._id}
                        className="border-b last:border-0 hover:bg-slate-50"
                      >
                        <td className="p-4">
                          {new Date(item.date).toLocaleDateString("en-IN")}
                        </td>

                        <td className="p-4">{item.category}</td>

                        <td className="p-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                              item.type === "income"
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {item.type}
                          </span>
                        </td>

                        <td className="p-4">{item.note || "—"}</td>

                        <td className="p-4 text-right font-semibold">
                          {formatAmount(Number(item.amount))}
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>
              
            )}
          </section>

        </main>
      </div>
    </div>
  );
}