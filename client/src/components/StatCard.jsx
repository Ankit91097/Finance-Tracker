import React from "react";

const colorMap = {
  green:  { wrap: "bg-gradient-to-br from-emerald-50 to-green-100  border-emerald-100",  icon: "bg-emerald-500",  val: "text-emerald-700", label: "text-emerald-600" },
  red:    { wrap: "bg-gradient-to-br from-rose-50 to-red-100        border-rose-100",     icon: "bg-rose-500",    val: "text-rose-700",   label: "text-rose-500"  },
  blue:   { wrap: "bg-gradient-to-br from-blue-50 to-indigo-100     border-blue-100",     icon: "bg-blue-500",    val: "text-blue-700",   label: "text-blue-500"  },
  purple: { wrap: "bg-gradient-to-br from-violet-50 to-purple-100   border-violet-100",   icon: "bg-violet-500",  val: "text-violet-700", label: "text-violet-500"},
  indigo: { wrap: "bg-gradient-to-br from-indigo-50 to-blue-100     border-indigo-100",   icon: "bg-indigo-500",  val: "text-indigo-700", label: "text-indigo-500"},
};

const StatCard = ({ title, value, icon, color = "blue", sub, trend }) => {
  const c = colorMap[color] || colorMap.blue;
  return (
    <div className={`${c.wrap} rounded-2xl p-5 border shadow-sm hover:shadow-md transition-shadow`}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className={`text-xs font-semibold uppercase tracking-widest ${c.label} mb-1`}>{title}</p>
          <p className={`text-2xl font-bold ${c.val} truncate mt-1`}>{value}</p>
          {sub && <p className="text-xs text-slate-400 mt-1.5">{sub}</p>}
          {trend !== undefined && (
            <div className={`inline-flex items-center gap-1 text-xs font-semibold mt-2 ${trend >= 0 ? "text-emerald-600" : "text-rose-500"}`}>
              <span>{trend >= 0 ? "↑" : "↓"}</span>
              <span>{Math.abs(trend)}% vs last month</span>
            </div>
          )}
        </div>
        <div className={`${c.icon} w-11 h-11 rounded-xl flex items-center justify-center text-xl text-white shadow-lg flex-shrink-0 ml-3`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

export default StatCard;
