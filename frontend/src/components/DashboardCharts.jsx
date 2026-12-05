
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from "chart.js";

import { Pie, Bar } from "react-chartjs-2";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
);

// Safely parse transaction dates
function parseDate(value) {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    const [year, month, day] = value.slice(0, 10).split("-").map(Number);
    return new Date(year, month - 1, day);
  }

  return new Date(value);
}

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

// Category-wise expense pie chart
function CategoryPieChart({ transactions }) {
  const categoryTotals = {};

  transactions
    .filter((item) => item.type === "expense")
    .forEach((item) => {
      const category = item.category || "Other";

      categoryTotals[category] =
        (categoryTotals[category] || 0) + Number(item.amount);
    });

  const labels = Object.keys(categoryTotals);
  const values = Object.values(categoryTotals);

  const pieData = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: [
          "#6366f1",
          "#f97316",
          "#10b981",
          "#ec4899",
          "#eab308",
          "#06b6d4",
        ],
        borderWidth: 2,
        borderColor: "#ffffff",
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
      },
      tooltip: {
        callbacks: {
          label: (context) =>
            `${context.label}: ${currency(context.raw)}`,
        },
      },
    },
  };

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-slate-800">
        Expense by Category
      </h2>

      <p className="mb-5 mt-1 text-sm text-slate-500">
        Category-wise expense distribution
      </p>

      {labels.length === 0 ? (
        <div className="flex h-72 items-center justify-center text-sm text-slate-400">
          No expense data available.
        </div>
      ) : (
        <div className="relative h-72">
          <Pie data={pieData} options={pieOptions} />
        </div>
      )}
    </div>
  );
}

// Monthly income vs expense bar chart
function MonthlyBarChart({ transactions }) {
  const currentDate = new Date();

  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() - 5 + index,
      1
    );

    return {
      key: `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`,
      label: date.toLocaleDateString("en-IN", {
        month: "short",
        year: "2-digit",
      }),
      income: 0,
      expense: 0,
    };
  });

  const monthlyMap = Object.fromEntries(
    months.map((month) => [month.key, month])
  );

  transactions.forEach((item) => {
    const date = parseDate(item.date);

    if (Number.isNaN(date.getTime())) return;

    const key = `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}`;

    const month = monthlyMap[key];

    if (!month) return;

    if (item.type === "income") {
      month.income += Number(item.amount);
    } else if (item.type === "expense") {
      month.expense += Number(item.amount);
    }
  });

  const barData = {
    labels: months.map((month) => month.label),
    datasets: [
      {
        label: "Income",
        data: months.map((month) => month.income),
        backgroundColor: "#10b981",
        borderRadius: 6,
      },
      {
        label: "Expense",
        data: months.map((month) => month.expense),
        backgroundColor: "#f87171",
        borderRadius: 6,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
      },
      tooltip: {
        callbacks: {
          label: (context) =>
            `${context.dataset.label}: ${currency(context.raw)}`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value) => `₹${value}`,
        },
      },
    },
  };

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-slate-800">
        Monthly Income vs Expenses
      </h2>

      <p className="mb-5 mt-1 text-sm text-slate-500">
        Financial comparison over the last 6 months
      </p>

      <div className="relative h-72">
        <Bar data={barData} options={barOptions} />
      </div>
    </div>
  );
}

export default function DashboardCharts({ transactions }) {
  return (
    <section className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
      <CategoryPieChart transactions={transactions} />
      <MonthlyBarChart transactions={transactions} />
    </section>
  );
}
