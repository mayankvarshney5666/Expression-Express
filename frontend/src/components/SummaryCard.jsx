
export default function SummaryCard({ title, amount, description, color }) {
  const colorClasses = {
    green: "bg-green-50 text-green-700",
    red: "bg-red-50 text-red-700",
    indigo: "bg-indigo-50 text-indigo-700",
  };

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{title}</p>

      <h3 className="mt-3 text-2xl font-bold text-slate-800">
        {amount}
      </h3>

      <span
        className={`mt-4 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
          colorClasses[color] || colorClasses.indigo
        }`}
      >
        {description}
      </span>
    </div>
  );
}
