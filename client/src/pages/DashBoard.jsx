import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchSummary, fetchCategoryReport, fetchTrends } from "../features/reportSlice";
import { fetchBudgets } from "../features/budgetSlice";
import { fetchTransactions } from "../features/transactionSlice";
import StatCard from "../components/StatCard";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
} from "recharts";

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const PIE_COLORS = ["#6366f1", "#f97316", "#22c55e", "#eab308", "#ec4899", "#06b6d4", "#8b5cf6", "#ef4444"];

const fmt = (n) => `₹${(Number(n) || 0).toLocaleString("en-IN", { minimumFractionDigits: 0 })}`;

const statusColor = { safe: "bg-green-400", warning: "bg-yellow-400", exceeded: "bg-red-500" };
const statusLabel = { safe: "text-green-600", warning: "text-yellow-600", exceeded: "text-red-600" };

const DashBoard = () => {
  const dispatch = useDispatch();
  const { summary, categoryReport, trends } = useSelector((s) => s.report);
  const { budgets } = useSelector((s) => s.budget);
  const { transactions } = useSelector((s) => s.transaction);

  useEffect(() => {
    dispatch(fetchSummary());
    dispatch(fetchCategoryReport());
    dispatch(fetchTrends());
    dispatch(fetchBudgets());
    dispatch(fetchTransactions({ limit: 5, skip: 0 }));
  }, [dispatch]);

  // Build trend chart data
  const trendData = trends.map((t) => ({
    name: `${MONTH_NAMES[t._id.month - 1]} ${t._id.year}`,
    Income: t.income,
    Expenses: t.expense,
  }));

  // Build pie data: income vs expense
  const pieData = [
    { name: "Income", value: summary.income },
    { name: "Expenses", value: summary.expense },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-0.5">Your financial overview at a glance</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Total Income" value={fmt(summary.income)} icon="💵" color="green" />
        <StatCard title="Total Expenses" value={fmt(summary.expense)} icon="💸" color="red" />
        <StatCard title="Net Balance" value={fmt(summary.balance)} icon="🏦" color="blue" />
        <StatCard title="Active Budgets" value={budgets.length} icon="💼" color="purple" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-5 border border-gray-200 shadow-sm">
          <h2 className="text-base font-semibold text-gray-700 mb-4">Income vs Expenses</h2>
          {summary.income === 0 && summary.expense === 0 ? (
            <div className="flex items-center justify-center h-48 text-gray-400 text-sm">No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                  paddingAngle={3} dataKey="value">
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={["#22c55e", "#ef4444"][i]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => fmt(v)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Category Breakdown Pie */}
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-5 border border-gray-200 shadow-sm">
          <h2 className="text-base font-semibold text-gray-700 mb-4">Expenses by Category</h2>
          {categoryReport.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-gray-400 text-sm">No expense data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={categoryReport} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                  paddingAngle={2} dataKey="total" nameKey="name">
                  {categoryReport.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => fmt(v)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Trend Line Chart */}
      <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-5 border border-gray-200 shadow-sm">
        <h2 className="text-base font-semibold text-gray-700 mb-4">Monthly Income vs Expenses</h2>
        {trendData.length === 0 ? (
          <div className="flex items-center justify-center h-40 text-gray-400 text-sm">No trend data yet</div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${v}`} />
              <Tooltip formatter={(v) => fmt(v)} />
              <Legend />
              <Line type="monotone" dataKey="Income" stroke="#22c55e" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="Expenses" stroke="#ef4444" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Budget Progress */}
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-5 border border-gray-200 shadow-sm">
          <h2 className="text-base font-semibold text-gray-700 mb-4">Budget Progress</h2>
          {budgets.length === 0 ? (
            <p className="text-sm text-gray-400">No budgets created yet.</p>
          ) : (
            <div className="space-y-4">
              {budgets.slice(0, 5).map((b) => (
                <div key={b._id}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">{b.name}</span>
                    <span className={`text-xs font-semibold capitalize ${statusLabel[b.status] || "text-gray-500"}`}>
                      {b.status}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${statusColor[b.status] || "bg-blue-400"}`}
                      style={{ width: `${Math.min(Number(b.percentage), 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>{fmt(b.spent)} spent</span>
                    <span>{fmt(b.amount)} limit</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-5 border border-gray-200 shadow-sm">
          <h2 className="text-base font-semibold text-gray-700 mb-4">Recent Transactions</h2>
          {transactions.length === 0 ? (
            <p className="text-sm text-gray-400">No transactions yet.</p>
          ) : (
            <div className="space-y-2">
              {transactions.slice(0, 5).map((t) => (
                <div key={t._id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm
                      ${t.type === "income" ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"}`}>
                      {t.type === "income" ? "↑" : "↓"}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700 capitalize">
                        {t.category?.name || "—"}
                      </p>
                      <p className="text-xs text-gray-400">
                        {new Date(t.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                      </p>
                    </div>
                  </div>
                  <span className={`text-sm font-semibold ${t.type === "income" ? "text-green-600" : "text-red-500"}`}>
                    {t.type === "income" ? "+" : "-"}{fmt(t.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashBoard;
