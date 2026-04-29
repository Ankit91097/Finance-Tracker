import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchBudgets, addBudget, editBudget, removeBudget } from "../features/budgetSlice";
import { fetchCategories } from "../features/categorySlice";
import Modal from "../components/Modal";

const fmt = (n) => `₹${(Number(n) || 0).toLocaleString("en-IN")}`;
const statusColor = { safe: "bg-green-400", warning: "bg-yellow-400", exceeded: "bg-red-500" };
const statusBadge = { safe: "bg-green-100 text-green-700", warning: "bg-yellow-100 text-yellow-700", exceeded: "bg-red-100 text-red-600" };

const Budgets = () => {
  const dispatch = useDispatch();
  const { budgets, loading, error } = useSelector((s) => s.budget);
  const { categories } = useSelector((s) => s.category);

  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", amount: "", categories: [], startDate: "", endDate: "" });
  const [formError, setFormError] = useState("");
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => { dispatch(fetchBudgets()); dispatch(fetchCategories()); }, [dispatch]);

  const expenseCategories = categories.filter(c => c.type === "expense");

  const openAdd = () => {
    setEditing(null);
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0];
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split("T")[0];
    setForm({ name: "", amount: "", categories: [], startDate: start, endDate: end });
    setFormError(""); setIsOpen(true);
  };
  const openEdit = (b) => {
    setEditing(b);
    setForm({
      name: b.name, amount: b.amount,
      categories: b.categories?.map(c => c._id) || [],
      startDate: new Date(b.startDate).toISOString().split("T")[0],
      endDate: new Date(b.endDate).toISOString().split("T")[0],
    });
    setFormError(""); setIsOpen(true);
  };
  const closeModal = () => { setIsOpen(false); setEditing(null); };

  const toggleCategory = (id) => {
    setForm(f => ({
      ...f, categories: f.categories.includes(id)
        ? f.categories.filter(c => c !== id)
        : [...f.categories, id]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.amount || !form.startDate || !form.endDate) {
      setFormError("Name, amount and dates are required"); return;
    }
    setFormError("");
    const payload = { ...form, amount: Number(form.amount) };
    let res;
    if (editing) res = await dispatch(editBudget({ id: editing._id, formData: payload }));
    else res = await dispatch(addBudget(payload));
    if (res.meta.requestStatus === "fulfilled") { closeModal(); dispatch(fetchBudgets()); }
    else setFormError(res.payload || "Something went wrong");
  };

  const handleDelete = async (id) => {
    await dispatch(removeBudget(id));
    setDeleteId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Budgets</h1>
          <p className="text-sm text-gray-500 mt-0.5">Track your spending against set limits</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-sm font-semibold rounded-xl shadow-md shadow-blue-200 hover:opacity-90 transition">
          + Create Budget
        </button>
      </div>

      {error && <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">{error}</div>}

      {loading && !budgets.length ? (
        <div className="text-center py-16 text-gray-400">Loading…</div>
      ) : budgets.length === 0 ? (
        <div className="bg-white/80 rounded-2xl border border-gray-200 p-12 text-center text-gray-400 text-sm shadow-sm">
          No budgets yet. Click "Create Budget" to get started.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {budgets.map((b) => (
            <div key={b._id} className="bg-white/80 backdrop-blur-lg rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-semibold text-gray-800">{b.name}</h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(b.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} –
                    {new Date(b.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${statusBadge[b.status] || ""}`}>
                  {b.status}
                </span>
              </div>

              {/* Progress */}
              <div>
                <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                  <span>{fmt(b.spent)} spent</span>
                  <span>{Number(b.percentage).toFixed(0)}%</span>
                </div>
                <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all ${statusColor[b.status] || "bg-blue-400"}`}
                    style={{ width: `${Math.min(Number(b.percentage), 100)}%` }} />
                </div>
                <div className="flex justify-between text-xs text-gray-400 mt-1.5">
                  <span>{fmt(b.remaining)} remaining</span>
                  <span>Limit: {fmt(b.amount)}</span>
                </div>
              </div>

              {/* Categories */}
              {b.categories?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {b.categories.map(c => (
                    <span key={c._id || c} className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full text-xs font-medium capitalize">
                      {c.name || c}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <button onClick={() => openEdit(b)}
                  className="flex-1 py-2 border border-blue-200 text-blue-600 rounded-xl text-sm font-medium hover:bg-blue-50 transition">Edit</button>
                <button onClick={() => setDeleteId(b._id)}
                  className="flex-1 py-2 border border-red-200 text-red-500 rounded-xl text-sm font-medium hover:bg-red-50 transition">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal isOpen={isOpen} onClose={closeModal} title={editing ? "Edit Budget" : "Create Budget"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && <div className="px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">{formError}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Budget Name *</label>
            <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Monthly Groceries" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Budget Amount (₹) *</label>
            <input type="number" min="0" step="0.01" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })}
              placeholder="0.00" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-400" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Start Date *</label>
              <input type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-400" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">End Date *</label>
              <input type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-400" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">Expense Categories (optional)</label>
            {expenseCategories.length === 0 ? (
              <p className="text-xs text-gray-400">No expense categories found. Add some in Categories.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {expenseCategories.map(c => (
                  <button key={c._id} type="button" onClick={() => toggleCategory(c._id)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition capitalize
                      ${form.categories.includes(c._id) ? "bg-indigo-500 text-white border-indigo-500" : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"}`}>
                    {c.name}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold rounded-xl hover:opacity-90 transition disabled:opacity-60">
            {loading ? "Saving…" : (editing ? "Update Budget" : "Create Budget")}
          </button>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Budget">
        <p className="text-sm text-gray-600 mb-5">Are you sure you want to delete this budget?</p>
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

export default Budgets;
