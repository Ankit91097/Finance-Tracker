import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchReminders, addReminder, removeReminder } from "../features/reminderSlice";
import { fetchCategories } from "../features/categorySlice";
import Modal from "../components/Modal";

const FREQ = ["once", "daily", "weekly", "monthly"];
const freqBadge = { once:"bg-gray-100 text-gray-600", daily:"bg-blue-100 text-blue-600", weekly:"bg-indigo-100 text-indigo-600", monthly:"bg-purple-100 text-purple-600" };

const Reminders = () => {
  const dispatch = useDispatch();
  const { reminders, loading, error } = useSelector((s) => s.reminder);
  const { categories } = useSelector((s) => s.category);

  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ title:"", category:"", dueDate:"", frequency:"once" });
  const [formError, setFormError] = useState("");
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => { dispatch(fetchReminders()); dispatch(fetchCategories()); }, [dispatch]);

  const openAdd = () => {
    setForm({ title:"", category:"", dueDate: new Date().toISOString().split("T")[0], frequency:"once" });
    setFormError(""); setIsOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.dueDate) { setFormError("Title and due date are required"); return; }
    setFormError("");
    const payload = { title: form.title, dueDate: form.dueDate, frequency: form.frequency };
    if (form.category) payload.category = form.category;
    const res = await dispatch(addReminder(payload));
    if (res.meta.requestStatus === "fulfilled") setIsOpen(false);
    else setFormError(res.payload || "Something went wrong");
  };

  const handleDelete = async (id) => {
    await dispatch(removeReminder(id));
    setDeleteId(null);
  };

  const isOverdue = (d) => new Date(d) < new Date();
  const isDueSoon = (d) => {
    const diff = (new Date(d) - new Date()) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 3;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Reminders</h1>
          <p className="text-sm text-gray-500 mt-0.5">Payment reminders and upcoming due dates</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-sm font-semibold rounded-xl shadow-md shadow-blue-200 hover:opacity-90 transition">
          + Add Reminder
        </button>
      </div>

      {error && <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">{error}</div>}

      {loading && !reminders.length ? (
        <div className="text-center py-16 text-gray-400">Loading…</div>
      ) : reminders.length === 0 ? (
        <div className="bg-white/80 rounded-2xl border border-gray-200 p-12 text-center text-gray-400 text-sm shadow-sm">
          No reminders yet. Add one to stay on top of payments.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {reminders.map((r) => {
            const overdue = isOverdue(r.dueDate);
            const soon = isDueSoon(r.dueDate);
            return (
              <div key={r._id}
                className={`bg-white/80 backdrop-blur-lg rounded-2xl border shadow-sm p-5 space-y-3
                  ${overdue ? "border-red-200" : soon ? "border-yellow-200" : "border-gray-200"}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{overdue ? "🔴" : soon ? "🟡" : "🔔"}</span>
                    <h3 className="text-sm font-semibold text-gray-800">{r.title}</h3>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize flex-shrink-0 ${freqBadge[r.frequency]||freqBadge.once}`}>
                    {r.frequency}
                  </span>
                </div>
                <div className="text-xs text-gray-500 space-y-1">
                  <p>
                    <span className="font-medium">Due: </span>
                    <span className={overdue ? "text-red-600 font-semibold" : soon ? "text-yellow-600 font-semibold" : ""}>
                      {new Date(r.dueDate).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })}
                    </span>
                    {overdue && " — Overdue"}
                    {!overdue && soon && " — Due soon"}
                  </p>
                  {r.category && <p><span className="font-medium">Category: </span>{r.category?.name || r.category}</p>}
                </div>
                <button onClick={() => setDeleteId(r._id)}
                  className="w-full py-1.5 border border-red-200 text-red-500 rounded-xl text-xs font-medium hover:bg-red-50 transition">
                  Delete
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Modal */}
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Add Reminder">
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && <div className="px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">{formError}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Title *</label>
            <input type="text" value={form.title} onChange={e => setForm({...form,title:e.target.value})}
              placeholder="e.g., Mortgage Payment"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Category (optional)</label>
            <select value={form.category} onChange={e => setForm({...form,category:e.target.value})}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-400">
              <option value="">None</option>
              {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Due Date *</label>
            <input type="date" value={form.dueDate} onChange={e => setForm({...form,dueDate:e.target.value})}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Frequency</label>
            <div className="grid grid-cols-2 gap-2">
              {FREQ.map(f => (
                <button key={f} type="button" onClick={() => setForm({...form,frequency:f})}
                  className={`py-2 rounded-xl text-sm font-medium border transition capitalize
                    ${form.frequency===f ? "bg-indigo-500 text-white border-indigo-500" : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"}`}>
                  {f}
                </button>
              ))}
            </div>
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold rounded-xl hover:opacity-90 transition disabled:opacity-60">
            {loading ? "Saving…" : "Add Reminder"}
          </button>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Reminder">
        <p className="text-sm text-gray-600 mb-5">Delete this reminder?</p>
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

export default Reminders;
