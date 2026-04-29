import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchSummary, fetchCategoryReport, fetchBudgetReport, fetchTrends } from "../features/reportSlice";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";

const TABS = ["Summary", "Category Breakdown", "Budget Utilization", "Monthly Trends"];
const PIE_COLORS = ["#6366f1","#f97316","#22c55e","#eab308","#ec4899","#06b6d4","#8b5cf6","#ef4444"];
const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const fmt = (n) => `₹${(Number(n)||0).toLocaleString("en-IN")}`;
const statusBadge = { safe:"bg-green-100 text-green-700", warning:"bg-yellow-100 text-yellow-700", exceeded:"bg-red-100 text-red-600" };
const statusBar = { safe:"bg-green-400", warning:"bg-yellow-400", exceeded:"bg-red-500" };

const Reports = () => {
  const dispatch = useDispatch();
  const { summary, categoryReport, budgetReport, trends, loading } = useSelector((s) => s.report);
  const [tab, setTab] = useState(0);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const load = () => {
    const params = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    dispatch(fetchSummary(params));
    dispatch(fetchCategoryReport(params));
    dispatch(fetchBudgetReport());
    dispatch(fetchTrends());
  };

  useEffect(() => { load(); }, [dispatch]);

  const trendData = trends.map((t) => ({
    name: `${MONTH_NAMES[t._id.month - 1]} ${t._id.year}`,
    Income: t.income,
    Expenses: t.expense,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Reports</h1>
        <p className="text-sm text-gray-500 mt-0.5">Detailed financial insights</p>
      </div>

      {/* Date filter */}
      <div className="bg-white/80 backdrop-blur-lg rounded-2xl border border-gray-200 shadow-sm p-4 flex flex-wrap gap-3 items-end">
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">From</label>
          <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-400" />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">To</label>
          <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-400" />
        </div>
        <button onClick={load} className="px-4 py-2 bg-blue-500 text-white text-sm font-semibold rounded-xl hover:bg-blue-600 transition">Apply</button>
        <button onClick={() => { setStartDate(""); setEndDate(""); dispatch(fetchSummary()); dispatch(fetchCategoryReport()); }}
          className="px-4 py-2 border border-gray-200 text-gray-600 text-sm rounded-xl hover:bg-gray-50 transition">Reset</button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white/60 rounded-xl p-1 border border-gray-200 shadow-sm flex-wrap">
        {TABS.map((t, i) => (
          <button key={t} onClick={() => setTab(i)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${tab===i ? "bg-white text-indigo-600 shadow-sm border border-gray-200" : "text-gray-500 hover:text-gray-700"}`}>
            {t}
          </button>
        ))}
      </div>

      {loading && <div className="text-center py-10 text-gray-400">Loading…</div>}

      {/* Summary */}
      {tab === 0 && !loading && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label:"Total Income", val:summary.income, cls:"text-green-600", bg:"bg-green-50", br:"border-green-100" },
              { label:"Total Expenses", val:summary.expense, cls:"text-red-600", bg:"bg-red-50", br:"border-red-100" },
              { label:"Net Balance", val:summary.balance, cls:"text-blue-700", bg:"bg-blue-50", br:"border-blue-100" },
            ].map(s => (
              <div key={s.label} className={`${s.bg} rounded-2xl p-6 border ${s.br} shadow-sm`}>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{s.label}</p>
                <p className={`text-3xl font-bold ${s.cls}`}>{fmt(s.val)}</p>
              </div>
            ))}
          </div>
          <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-5 border border-gray-200 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">Income vs Expenses</h2>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={[{name:"Income",value:summary.income},{name:"Expenses",value:summary.expense}]}
                  cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={3} dataKey="value">
                  <Cell fill="#22c55e"/><Cell fill="#ef4444"/>
                </Pie>
                <Tooltip formatter={v=>fmt(v)}/><Legend/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Category */}
      {tab === 1 && !loading && (
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-5 border border-gray-200 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Expenses by Category</h2>
          {categoryReport.length === 0 ? <p className="text-sm text-gray-400 py-8 text-center">No data</p> : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={categoryReport} cx="50%" cy="50%" innerRadius={65} outerRadius={100} paddingAngle={2} dataKey="total" nameKey="name">
                    {categoryReport.map((_,i) => <Cell key={i} fill={PIE_COLORS[i%PIE_COLORS.length]}/>)}
                  </Pie>
                  <Tooltip formatter={v=>fmt(v)}/><Legend/>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-3">
                {categoryReport.map((c,i) => (
                  <div key={c.name}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-gray-700 capitalize">{c.name}</span>
                      <span className="font-semibold">{fmt(c.total)}</span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{width:`${Math.min((c.total/(categoryReport[0]?.total||1))*100,100)}%`,background:PIE_COLORS[i%PIE_COLORS.length]}}/>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Budget */}
      {tab === 2 && !loading && (
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-5 border border-gray-200 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Budget Utilization</h2>
          {budgetReport.length === 0 ? <p className="text-sm text-gray-400 py-8 text-center">No budgets</p> : (
            <div className="space-y-5">
              {budgetReport.map(b => (
                <div key={b.budgetName}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-semibold text-gray-800">{b.budgetName}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${statusBadge[b.status]||""}`}>{b.status}</span>
                  </div>
                  <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${statusBar[b.status]||"bg-blue-400"}`} style={{width:`${Math.min(Number(b.percentage),100)}%`}}/>
                  </div>
                  <div className="flex justify-between text-xs text-gray-400 mt-1.5">
                    <span>{fmt(b.spent)} / {fmt(b.budgetAmount)}</span>
                    <span>{Number(b.percentage).toFixed(1)}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Trends */}
      {tab === 3 && !loading && (
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-5 border border-gray-200 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Monthly Trends</h2>
          {trendData.length === 0 ? <p className="text-sm text-gray-400 py-8 text-center">No data</p> : (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={trendData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
                <XAxis dataKey="name" tick={{fontSize:12}}/>
                <YAxis tick={{fontSize:12}} tickFormatter={v=>`₹${v}`}/>
                <Tooltip formatter={v=>fmt(v)}/><Legend/>
                <Bar dataKey="Income" fill="#22c55e" radius={[4,4,0,0]}/>
                <Bar dataKey="Expenses" fill="#ef4444" radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      )}
    </div>
  );
};

export default Reports;
