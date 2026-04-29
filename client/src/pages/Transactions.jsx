import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchTransactions, addTransaction, editTransaction, removeTransaction } from "../features/transactionSlice";
import { fetchCategories } from "../features/categorySlice";
import Modal from "../components/Modal";

const LIMIT = 10;
const fmt = (n) => `₹${(Number(n) || 0).toLocaleString("en-IN")}`;

const Transactions = () => {
  const dispatch = useDispatch();
  const { transactions, total, pages, loading, error } = useSelector((s) => s.transaction);
  const { categories } = useSelector((s) => s.category);

  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ type: "", category: "", startDate: "", endDate: "" });
  const [applied, setApplied] = useState({});

  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ category: "", type: "expense", amount: "", date: "" });
  const [formError, setFormError] = useState("");
  const [deleteId, setDeleteId] = useState(null);

  const loadData = (pg = page, f = applied) => {
    const skip = (pg - 1) * LIMIT;
    const params = { skip, limit: LIMIT, ...f };
    Object.keys(params).forEach(k => { if (!params[k]) delete params[k]; });
    dispatch(fetchTransactions(params));
  };

  useEffect(() => { dispatch(fetchCategories()); }, [dispatch]);
  useEffect(() => { loadData(); }, [page, applied]);

  const applyFilters = () => { setApplied({ ...filters }); setPage(1); };
  const clearFilters = () => { setFilters({ type: "", category: "", startDate: "", endDate: "" }); setApplied({}); setPage(1); };

  const openAdd = () => {
    setEditing(null);
    setForm({ category: "", type: "expense", amount: "", date: new Date().toISOString().split("T")[0] });
    setFormError(""); setIsOpen(true);
  };
  const openEdit = (t) => {
    setEditing(t);
    setForm({
      category: t.category?.name || "",
      type: t.type,
      amount: t.amount,
      date: new Date(t.date).toISOString().split("T")[0],
    });
    setFormError(""); setIsOpen(true);
  };
  const closeModal = () => { setIsOpen(false); setEditing(null); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.category || !form.amount || !form.date) { setFormError("All fields are required"); return; }
    setFormError("");
    const payload = { ...form, amount: Number(form.amount) };
    let res;
    if (editing) res = await dispatch(editTransaction({ id: editing._id, formData: payload }));
    else res = await dispatch(addTransaction(payload));
    if (res.meta.requestStatus === "fulfilled") { closeModal(); loadData(); }
    else setFormError(res.payload || "Something went wrong");
  };

  const handleDelete = async (id) => {
    await dispatch(removeTransaction(id));
    setDeleteId(null);
    loadData();
  };

  const filteredCats = categories.filter(c => !form.type || c.type === form.type);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Transactions</h1>
          <p className="text-sm text-gray-500 mt-0.5">{total} total transactions</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-sm font-semibold rounded-xl shadow-md shadow-blue-200 hover:opacity-90 transition">
          + Add Transaction
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white/80 backdrop-blur-lg rounded-2xl border border-gray-200 shadow-sm p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
          <select value={filters.type} onChange={e => setFilters({ ...filters, type: e.target.value })}
            className="px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-400">
            <option value="">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select value={filters.category} onChange={e => setFilters({ ...filters, category: e.target.value })}
            className="px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-400">
            <option value="">All Categories</option>
            {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <input type="date" value={filters.startDate} onChange={e => setFilters({ ...filters, startDate: e.target.value })}
            className="px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-400" />
          <input type="date" value={filters.endDate} onChange={e => setFilters({ ...filters, endDate: e.target.value })}
            className="px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-400" />
        </div>
        <div className="flex gap-2">
          <button onClick={applyFilters}
            className="px-4 py-2 bg-blue-500 text-white text-sm font-semibold rounded-xl hover:bg-blue-600 transition">Apply</button>
          <button onClick={clearFilters}
            className="px-4 py-2 border border-gray-200 text-gray-600 text-sm rounded-xl hover:bg-gray-50 transition">Clear</button>
        </div>
      </div>

      {error && <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">{error}</div>}

      {/* Table */}
      <div className="bg-white/80 backdrop-blur-lg rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="text-center py-16 text-gray-400">Loading…</div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-16 text-gray-400 text-sm">No transactions found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60">
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</th>
                  <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-5 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {transactions.map((t) => (
                  <tr key={t._id} className="hover:bg-gray-50/60 transition">
                    <td className="px-5 py-3 text-gray-600">
                      {new Date(t.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                    <td className="px-5 py-3 capitalize text-gray-700 font-medium">{t.category?.name || "—"}</td>
                    <td className="px-5 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize
                        ${t.type === "income" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                        {t.type}
                      </span>
                    </td>
                    <td className={`px-5 py-3 text-right font-semibold ${t.type === "income" ? "text-green-600" : "text-red-500"}`}>
                      {t.type === "income" ? "+" : "-"}{fmt(t.amount)}
                    </td>
                    <td className="px-5 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => openEdit(t)} className="w-7 h-7 rounded-lg flex items-center justify-center text-blue-500 hover:bg-blue-50 text-xs transition">✏️</button>
                        <button onClick={() => setDeleteId(t._id)} className="w-7 h-7 rounded-lg flex items-center justify-center text-red-400 hover:bg-red-50 text-xs transition">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100">
            <p className="text-xs text-gray-400">Page {page} of {pages}</p>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
                className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm text-gray-600 disabled:opacity-40 hover:bg-gray-50 transition">← Prev</button>
              <button disabled={page === pages} onClick={() => setPage(p => p + 1)}
                className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm text-gray-600 disabled:opacity-40 hover:bg-gray-50 transition">Next →</button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={isOpen} onClose={closeModal} title={editing ? "Edit Transaction" : "Add Transaction"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && <div className="px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">{formError}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Type *</label>
            <div className="flex gap-3">
              {["income", "expense"].map(t => (
                <button key={t} type="button" onClick={() => setForm({ ...form, type: t, category: "" })}
                  className={`flex-1 py-2 rounded-xl text-sm font-semibold border transition capitalize
                    ${form.type === t ? (t === "income" ? "bg-green-500 text-white border-green-500" : "bg-red-500 text-white border-red-500")
                      : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Category *</label>
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-400">
              <option value="">Select category</option>
              {filteredCats.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Amount (₹) *</label>
            <input type="number" min="0" step="0.01" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })}
              placeholder="0.00" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Date *</label>
            <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-400" />
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold rounded-xl hover:opacity-90 transition disabled:opacity-60">
            {loading ? "Saving…" : (editing ? "Update Transaction" : "Add Transaction")}
          </button>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Transaction">
        <p className="text-sm text-gray-600 mb-5">Are you sure you want to delete this transaction?</p>
        <div className="flex gap-3">
          <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm hover:bg-gray-50 transition">Cancel</button>
          <button onClick={() => handleDelete(deleteId)} disabled={loading}
            className="flex-1 py-2.5 bg-red-500 text-white font-semibold rounded-xl text-sm hover:bg-red-600 transition disabled:opacity-60">
            {loading ? "Deleting…" : "Delete"}
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default Transactions;
