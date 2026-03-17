import { useCallback, useEffect, useState } from "react";

const API = "http://localhost:5000/api/pharmacy";

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

// ─── Icons ────────────────────────────────────────────────────────────────────
const Icon = ({ path, size = 16, stroke = "currentColor", strokeWidth = 2, fill = "none", className = "" }) => (
  <svg width={size} height={size} fill={fill} stroke={stroke} strokeWidth={strokeWidth}
    strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" className={className}>
    {Array.isArray(path)
      ? path.map((d, i) => <path key={i} d={d} />)
      : <path d={path} />}
  </svg>
);

const ICONS = {
  pharmacy: ["M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18", "M12 12h.01"],
  plus: "M12 5v14M5 12h14",
  edit: ["M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7", "M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"],
  trash: ["M3 6h18", "M19 6l-1 14H6L5 6", "M10 11v6M14 11v6", "M9 6V4h6v2"],
  close: "M18 6L6 18M6 6l12 12",
  search: ["M21 21l-4.35-4.35", "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z"],
  phone: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.6 19.79 19.79 0 0 1 1.58 5a2 2 0 0 1 1.94-2.18h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 10.4a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z",
  mail: ["M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z", "M22 6l-10 7L2 6"],
  location: ["M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z", "M12 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"],
  building: ["M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", "M9 22V12h6v10"],
  info: ["M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z", "M12 16v-4M12 8h.01"],
  receipt: "M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 0 2-2h2a2 2 0 0 1 2 2M9 12h6M9 16h4",
  check: "M20 6L9 17l-5-5",
  alert: ["M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z", "M12 9v4M12 17h.01"],
};

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ toasts }) {
  return (
    <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2">
      {toasts.map(t => (
        <div key={t.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl text-sm font-medium text-white transition-all duration-300 ${t.type === "success" ? "bg-emerald-500" : "bg-red-500"}`}
          style={{ animation: "slideUp 0.3s ease" }}>
          <Icon path={t.type === "success" ? ICONS.check : ICONS.alert} size={15} stroke="white" strokeWidth={2.5} />
          {t.message}
        </div>
      ))}
    </div>
  );
}

// ─── Confirm Dialog ───────────────────────────────────────────────────────────
function ConfirmDialog({ open, name, onConfirm, onCancel, loading }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center" style={{ background: "rgba(15,12,30,0.5)", backdropFilter: "blur(3px)" }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden" style={{ animation: "fadeIn 0.2s ease" }}>
        <div className="p-6">
          <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
            <Icon path={ICONS.trash} size={20} stroke="#ef4444" strokeWidth={2} />
          </div>
          <h3 className="text-base font-bold text-gray-800 text-center">Delete Pharmacy?</h3>
          <p className="text-sm text-gray-500 text-center mt-1.5">
            <span className="font-semibold text-gray-700">"{name}"</span> will be permanently removed.
          </p>
        </div>
        <div className="flex border-t border-gray-100">
          <button onClick={onCancel} className="flex-1 py-3.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition">Cancel</button>
          <div className="w-px bg-gray-100" />
          <button onClick={onConfirm} disabled={loading}
            className="flex-1 py-3.5 text-sm font-semibold text-red-500 hover:bg-red-50 transition flex items-center justify-center gap-2">
            {loading
              ? <Icon path={ICONS.spinner} size={14} stroke="currentColor" strokeWidth={3} className="animate-spin" />
              : null}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Side Panel ───────────────────────────────────────────────────────────────
const EMPTY_FORM = { name: "", address: "", phone: "", gst: "" };

function PharmacyPanel({ open, onClose, onSave, editPharmacy }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const isEditing = !!editPharmacy;

  useEffect(() => {
    if (open) {
      setForm(editPharmacy
        ? { name: editPharmacy.name || "", address: editPharmacy.address || "", phone: editPharmacy.phone || "", gst: editPharmacy.gst || "" }
        : EMPTY_FORM
      );
      setErrors({});
    }
  }, [open, editPharmacy]);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.address.trim()) e.address = "Address is required";
    if (form.phone && !/^[0-9+\-\s()]{7,15}$/.test(form.phone.trim())) e.phone = "Enter a valid phone number";
    if (form.gst && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(form.gst.trim().toUpperCase())) {
      e.gst = "Enter a valid 15-character GST number (e.g. 22AAAAA0000A1Z5)";
    }
    return e;
  };

  const handleChange = (field, val) => {
    setForm(f => ({ ...f, [field]: val }));
    if (errors[field]) setErrors(e => ({ ...e, [field]: "" }));
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    try {
      let result;
      if (isEditing) {
        const res = await fetch(`${API}/${editPharmacy._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        result = await res.json();
        if (!res.ok) throw new Error(result.error || "Update failed");
      } else {
        const res = await fetch(API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        result = await res.json();
        if (!res.ok) throw new Error(result.error || "Create failed");
      }
      onSave(result, isEditing);
      onClose();
    } catch (err) {
      setErrors({ api: err.message });
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { key: "name", label: "Pharmacy Name", placeholder: "e.g. Apollo Pharmacy", icon: ICONS.building, required: true },
    { key: "address", label: "Address", placeholder: "e.g. 12, MG Road, Delhi", icon: ICONS.location, required: true },
    { key: "phone", label: "Phone", placeholder: "e.g. +91 98765 43210", icon: ICONS.phone },
    { key: "gst", label: "GST Number", placeholder: "e.g. 22AAAAA0000A1Z5", icon: ICONS.receipt },
  ];

  return (
    <>
      <div onClick={onClose} className="fixed inset-0 z-40 transition-all duration-300"
        style={{ background: open ? "rgba(15,12,30,0.45)" : "transparent", pointerEvents: open ? "auto" : "none", backdropFilter: open ? "blur(2px)" : "none" }} />

      <div className="fixed top-0 right-0 h-full z-50 flex flex-col bg-white shadow-2xl transition-transform duration-300 ease-in-out"
        style={{ width: "440px", transform: open ? "translateX(0)" : "translateX(100%)" }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100"
          style={{ background: "linear-gradient(135deg, #6d28d9 0%, #7c3aed 100%)" }}>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">{isEditing ? "Edit Pharmacy" : "Add Pharmacy"}</h2>
            <p className="text-violet-200 text-xs mt-0.5">{isEditing ? "Update pharmacy details" : "Register a new pharmacy"}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition">
            <Icon path={ICONS.close} size={16} strokeWidth={2.5} />
          </button>
        </div>

        {/* Form */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
          {errors.api && (
            <div className="flex items-center gap-2.5 p-3 bg-red-50 border border-red-200 rounded-lg">
              <Icon path={ICONS.alert} size={14} stroke="#ef4444" strokeWidth={2} />
              <p className="text-red-600 text-xs font-medium">{errors.api}</p>
            </div>
          )}

          {fields.map(({ key, label, placeholder, icon, required }) => (
            <div key={key}>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                {label} {required && <span className="text-red-400">*</span>}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <Icon path={icon} size={14} strokeWidth={2} />
                </span>
                <input
                  value={form[key]}
                  onChange={e => handleChange(key, e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleSubmit()}
                  placeholder={placeholder}
                  className={`w-full pl-9 pr-4 py-2.5 rounded-lg border text-sm transition focus:outline-none focus:ring-2 focus:ring-violet-400 ${errors[key] ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50 focus:bg-white"}`}
                />
              </div>
              {errors[key] && <p className="text-red-500 text-xs mt-1">{errors[key]}</p>}
            </div>
          ))}

          <div className="flex gap-2.5 p-3.5 bg-violet-50 rounded-lg border border-violet-100 mt-2">
            <Icon path={ICONS.info} size={14} stroke="#7c3aed" strokeWidth={2} className="shrink-0 mt-0.5" />
            <p className="text-violet-600 text-xs leading-relaxed">Name and address are required. Phone is optional but recommended for contact purposes.</p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-lg border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition">Cancel</button>
          <button onClick={handleSubmit} disabled={loading}
            className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-white transition flex items-center justify-center gap-2"
            style={{ background: "linear-gradient(135deg, #6d28d9, #7c3aed)" }}>
            {loading
              ? <Icon path={ICONS.spinner} size={14} stroke="white" strokeWidth={3} className="animate-spin" />
              : <Icon path={isEditing ? ICONS.check : ICONS.plus} size={14} stroke="white" strokeWidth={2.5} />}
            {loading ? (isEditing ? "Saving..." : "Creating...") : (isEditing ? "Save Changes" : "Add Pharmacy")}
          </button>
        </div>
      </div>
    </>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
function Pharmacy() {
  const [pharmacies, setPharmacies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [panelOpen, setPanelOpen] = useState(false);
  const [editPharmacy, setEditPharmacy] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [toasts, setToasts] = useState([]);

  const toast = (message, type = "success") => {
    const id = Date.now();
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  };

  const fetchPharmacies = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(API);
      const data = await res.json();
      setPharmacies(Array.isArray(data) ? data : []);
    } catch {
      toast("Failed to load pharmacies", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPharmacies(); }, [fetchPharmacies]);

  const handleSave = (pharmacy, isEditing) => {
    if (isEditing) {
      setPharmacies(p => p.map(x => x._id === pharmacy._id ? pharmacy : x));
      toast("Pharmacy updated successfully");
    } else {
      setPharmacies(p => [pharmacy, ...p]);
      toast("Pharmacy created successfully");
    }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      const res = await fetch(`${API}/${deleteTarget._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setPharmacies(p => p.filter(x => x._id !== deleteTarget._id));
      toast("Pharmacy deleted");
    } catch {
      toast("Failed to delete pharmacy", "error");
    } finally {
      setDeleteLoading(false);
      setDeleteTarget(null);
    }
  };

  const handleEdit = (pharmacy) => { setEditPharmacy(pharmacy); setPanelOpen(true); };
  const handleClosePanel = () => { setPanelOpen(false); setEditPharmacy(null); };

  const filtered = pharmacies.filter(p =>
    [p.name, p.address, p.phone].some(f => f?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-gray-50" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        @keyframes slideUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        .row-enter { animation: fadeIn 0.3s ease; }
        .spin { animation: spin 0.8s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #6d28d9, #7c3aed)" }}>
            <Icon path={ICONS.pharmacy} size={16} stroke="white" strokeWidth={2.5} />
          </div>
          <span className="font-bold text-gray-800 text-base">Pharmacy Management</span>
        </div>
        <div className="text-xs text-gray-400">{pharmacies.length} total pharmacies</div>
      </div>

      <div className="px-8 py-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Pharmacies</h1>
            <p className="text-sm text-gray-500 mt-0.5">Manage all registered pharmacies</p>
          </div>
          <button onClick={() => { setEditPharmacy(null); setPanelOpen(true); }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5"
            style={{ background: "linear-gradient(135deg, #6d28d9, #7c3aed)" }}>
            <Icon path={ICONS.plus} size={15} stroke="white" strokeWidth={2.5} />
            Add Pharmacy
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: "Total Pharmacies", value: pharmacies.length, icon: ICONS.building, color: "text-violet-600 bg-violet-50" },
            { label: "With Phone", value: pharmacies.filter(p => p.phone).length, icon: ICONS.phone, color: "text-sky-600 bg-sky-50" },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl border border-gray-100 px-5 py-4 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${s.color}`}>
                <Icon path={s.icon} size={18} strokeWidth={2} />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{s.value}</div>
                <div className="text-xs text-gray-400 font-medium">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="bg-white rounded-xl border border-gray-100 mb-4 flex items-center gap-3 px-4 py-2.5">
          <Icon path={ICONS.search} size={15} stroke="#9ca3af" strokeWidth={2} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, address, phone"
            className="flex-1 text-sm text-gray-700 placeholder-gray-400 focus:outline-none" />
          {search && <button onClick={() => setSearch("")} className="text-gray-400 hover:text-gray-600 text-xs">✕</button>}
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100" style={{ background: "#fafafa" }}>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Pharmacy</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Address</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Phone</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">GST No.</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Created</th>
                <th className="px-5 py-3.5">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-16">
                    <div className="flex flex-col items-center gap-3">
                      <svg className="spin" width="24" height="24" fill="none" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10" stroke="#e5e7eb" strokeWidth="4" />
                        <path d="M12 2a10 10 0 0 1 10 10" stroke="#7c3aed" strokeWidth="4" strokeLinecap="round" />
                      </svg>
                      <p className="text-gray-400 text-sm">Loading pharmacies...</p>
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-16">
                    <div className="flex flex-col items-center gap-2">
                      <Icon path={ICONS.pharmacy} size={32} stroke="#d1d5db" strokeWidth={1.5} />
                      <p className="text-gray-400 text-sm">{search ? "No results found" : "No pharmacies added yet"}</p>
                      {!search && (
                        <button onClick={() => setPanelOpen(true)}
                          className="mt-2 text-xs font-semibold text-violet-600 hover:underline">
                          Add your first pharmacy
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : filtered.map((ph, i) => (
                <tr key={ph._id}
                  className="border-b border-gray-50 hover:bg-violet-50/30 transition-colors row-enter"
                  style={{ animationDelay: `${i * 35}ms` }}>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center flex-shrink-0">
                        <Icon path={ICONS.building} size={13} stroke="#7c3aed" strokeWidth={2.2} />
                      </div>
                      <span className="text-sm font-semibold text-gray-800">{ph.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="text-sm text-gray-500 max-w-[200px] truncate block" title={ph.address}>
                      {ph.address || <span className="text-gray-300 italic">—</span>}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    {ph.phone
                      ? <span className="text-sm text-gray-600 font-mono">{ph.phone}</span>
                      : <span className="text-gray-300 text-sm italic">—</span>}
                  </td>
                  <td className="px-5 py-3.5">
                    {ph.gst
                      ? <code className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-md font-mono">{ph.gst.toUpperCase()}</code>
                      : <span className="text-gray-300 text-sm italic">—</span>}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-500">{ph.createdAt ? formatDate(ph.createdAt) : "—"}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleEdit(ph)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-violet-50 hover:text-violet-600 transition">
                        <Icon path={ICONS.edit} size={14} strokeWidth={2} />
                      </button>
                      <button onClick={() => setDeleteTarget(ph)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition">
                        <Icon path={ICONS.trash} size={14} strokeWidth={2} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length > 0 && (
          <p className="text-xs text-gray-400 mt-3 text-right">Showing {filtered.length} of {pharmacies.length} pharmacies</p>
        )}
      </div>

      <PharmacyPanel open={panelOpen} onClose={handleClosePanel} onSave={handleSave} editPharmacy={editPharmacy} />

      <ConfirmDialog
        open={!!deleteTarget}
        name={deleteTarget?.name}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteLoading}
      />

      <Toast toasts={toasts} />
    </div>
  );
}

export default Pharmacy;