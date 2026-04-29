import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchCategories, addCategory, editCategory, removeCategory } from "../features/categorySlice";
import Modal from "../components/Modal";

const TYPES = ["income", "expense"];

const Categories = () => {
  const dispatch = useDispatch();
  const { categories, loading, error } = useSelector((s) => s.category);

  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", type: "expense" });
  const [formError, setFormError] = useState("");
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => { dispatch(fetchCategories()); }, [dispatch]);

  const openAdd = () => { setEditing(null); setForm({ name: "", type: "expense" }); setFormError(""); setIsOpen(true); };
  const openEdit = (cat) => { setEditing(cat); setForm({ name: cat.name, type: cat.type }); setFormError(""); setIsOpen(true); };
  const closeModal = () => { setIsOpen(false); setEditing(null); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setFormError("Category name is required"); return; }
    setFormError("");
    let res;
    if (editing) {
      res = await dispatch(editCategory({ id: editing._id, formData: form }));
    } else {
      res = await dispatch(addCategory(form));
    }
    if (res.meta.requestStatus === "fulfilled") closeModal();
    else setFormError(res.payload || "Something went wrong");
  };

  const handleDelete = async (id) => {
    await dispatch(removeCategory(id));
    setDeleteId(null);
  };

  const income = categories.filter(c => c.type === "income");
  const expense = categories.filter(c => c.type === "expense");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Categories</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage your income and expense categories</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-sm font-semibold rounded-xl shadow-md shadow-blue-200 hover:opacity-90 transition">
          + Add Category
        </button>
      </div>

      {error && <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">{error}</div>}

      {loading && !categories.length ? (
        <div className="text-center py-16 text-gray-400">Loading…</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[{ label: "Income Categories", data: income, badge: "bg-green-100 text-green-700" },
            { label: "Expense Categories", data: expense, badge: "bg-red-100 text-red-600" }
          ].map(({ label, data, badge }) => (
            <div key={label} className="bg-white/80 backdrop-blur-lg rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100">
                <h2 className="text-sm font-semibold text-gray-700">{label}</h2>
              </div>
              {data.length === 0 ? (
                <div className="px-5 py-8 text-center text-sm text-gray-400">No {label.toLowerCase()} yet</div>
              ) : (
                <ul className="divide-y divide-gray-50">
                  {data.map((cat) => (
                    <li key={cat._id} className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition">
                      <div className="flex items-center gap-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${badge}`}>
                          {cat.type}
                        </span>
                        <span className="text-sm font-medium text-gray-700 capitalize">{cat.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(cat)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-blue-500 hover:bg-blue-50 transition text-xs">✏️</button>
                        <button onClick={() => setDeleteId(cat._id)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-red-400 hover:bg-red-50 transition text-xs">🗑️</button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal isOpen={isOpen} onClose={closeModal} title={editing ? "Edit Category" : "Add Category"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && <div className="px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">{formError}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Category Name *</label>
            <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Groceries" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-400 transition text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Type *</label>
            <div className="flex gap-3">
              {TYPES.map(t => (
                <button key={t} type="button" onClick={() => setForm({ ...form, type: t })}
                  className={`flex-1 py-2 rounded-xl text-sm font-semibold border transition capitalize
                    ${form.type === t ? (t === "income" ? "bg-green-500 text-white border-green-500" : "bg-red-500 text-white border-red-500")
                      : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold rounded-xl hover:opacity-90 transition disabled:opacity-60">
            {loading ? "Saving…" : (editing ? "Update Category" : "Add Category")}
          </button>
        </form>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Category">
        <p className="text-sm text-gray-600 mb-5">Are you sure you want to delete this category? This cannot be undone.</p>
        <div className="flex gap-3">
          <button onClick={() => setDeleteId(null)}
            className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm hover:bg-gray-50 transition">
            Cancel
          </button>
          <button onClick={() => handleDelete(deleteId)} disabled={loading}
            className="flex-1 py-2.5 bg-red-500 text-white font-semibold rounded-xl text-sm hover:bg-red-600 transition disabled:opacity-60">
            {loading ? "Deleting…" : "Delete"}
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default Categories;
