import { useState } from "react";

const MOCK_PHARMACIES = [
  {
    _id: "ph001",
    name: "City Pharma",
    gst: "27AAPFU0939F1ZV",
    phone: "9876543210",
    ms: "MedLife Store",
    address: "12, MG Road, Mumbai, Maharashtra 400001",
    createdAt: "2026-03-01T10:00:00.000Z",
  },
  {
    _id: "ph002",
    name: "HealthPlus Pharmacy",
    gst: "07AAACR5055K1Z5",
    phone: "9123456780",
    ms: "Apollo Medstore",
    address: "45, Connaught Place, New Delhi 110001",
    createdAt: "2026-03-03T08:30:00.000Z",
  },
  {
    _id: "ph003",
    name: "CareWell Drugs",
    gst: "29ABCDE1234F2ZT",
    phone: "8887776660",
    ms: "CareWell Medical",
    address: "78, Brigade Road, Bengaluru, Karnataka 560001",
    createdAt: "2026-03-05T14:00:00.000Z",
  },
];

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

function PharmacyAvatar({ name }) {
  const colors = ["bg-violet-500", "bg-sky-500", "bg-emerald-500", "bg-amber-500", "bg-rose-500", "bg-teal-500"];
  const color = colors[name.charCodeAt(0) % colors.length];
  const initials = name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
  return (
    <div className={`w-9 h-9 rounded-xl ${color} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
      {initials}
    </div>
  );
}

function Field({ label, icon, children, error }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">{icon}</span>
        {children}
      </div>
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}

function AddPharmacyPanel({ open, onClose, onSave, editItem }) {
  const empty = { name: "", gst: "", phone: "", ms: "", address: "" };
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // sync with edit
  useState(() => {
    if (editItem) setForm({ name: editItem.name, gst: editItem.gst, phone: editItem.phone, ms: editItem.ms, address: editItem.address });
    else setForm(empty);
    setErrors({});
  }, [editItem, open]);

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: undefined })); };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Pharmacy name is required";
    if (!form.gst.trim()) e.gst = "GST number is required";
    else if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(form.gst.trim()))
      e.gst = "Enter a valid 15-digit GST number";
    if (!form.phone.trim()) e.phone = "Phone number is required";
    else if (!/^[6-9]\d{9}$/.test(form.phone.trim())) e.phone = "Enter a valid 10-digit mobile number";
    if (!form.ms.trim()) e.ms = "Medical store name is required";
    if (!form.address.trim()) e.address = "Address is required";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    setTimeout(() => {
      onSave({
        _id: editItem?._id || Math.random().toString(36).slice(2),
        ...form,
        createdAt: editItem?.createdAt || new Date().toISOString(),
      });
      setForm(empty); setErrors({}); setLoading(false);
      onClose();
    }, 700);
  };

  const handleClose = () => { setForm(empty); setErrors({}); onClose(); };
  const isEditing = !!editItem;

  const iconFor = (path) => (
    <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d={path} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );

  const inputClass = (k) =>
    `w-full pl-9 pr-4 py-2.5 rounded-lg border text-sm transition focus:outline-none focus:ring-2 focus:ring-violet-400 ${errors[k] ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50 focus:bg-white"
    }`;

  return (
    <>
      {/* Backdrop */}
      <div onClick={handleClose} className="fixed inset-0 z-40 transition-all duration-300"
        style={{ background: open ? "rgba(15,12,30,0.45)" : "transparent", pointerEvents: open ? "auto" : "none", backdropFilter: open ? "blur(2px)" : "none" }} />

      {/* Panel */}
      <div className="fixed top-0 right-0 h-full z-50 flex flex-col bg-white shadow-2xl transition-transform duration-300 ease-in-out"
        style={{ width: "460px", transform: open ? "translateX(0)" : "translateX(100%)" }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100"
          style={{ background: "linear-gradient(135deg, #6d28d9 0%, #7c3aed 100%)" }}>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">{isEditing ? "Edit Pharmacy" : "Add New Pharmacy"}</h2>
            <p className="text-violet-200 text-xs mt-0.5">{isEditing ? "Update pharmacy details" : "Fill in the pharmacy information"}</p>
          </div>
          <button onClick={handleClose} className="w-8 h-8 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition">
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Form */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">

          {/* Name */}
          <Field label="Pharmacy Name" error={errors.name}
            icon={iconFor("M19 21V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5m-4 0h4")}>
            <input value={form.name} onChange={e => set("name", e.target.value)}
              placeholder="e.g. City Pharma" className={inputClass("name")} />
          </Field>

          {/* GST */}
          <Field label="GST Number" error={errors.gst}
            icon={iconFor("M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z")}>
            <input value={form.gst} onChange={e => set("gst", e.target.value.toUpperCase())}
              placeholder="e.g. 27AAPFU0939F1ZV" maxLength={15} className={`${inputClass("gst")} font-mono tracking-wider`} />
          </Field>

          {/* Phone */}
          <Field label="Phone Number" error={errors.phone}
            icon={iconFor("M3 5a2 2 0 0 1 2-2h3.28a1 1 0 0 1 .948.684l1.498 4.493a1 1 0 0 1-.502 1.21l-2.257 1.13a11.042 11.042 0 0 0 5.516 5.516l1.13-2.257a1 1 0 0 1 1.21-.502l4.493 1.498a1 1 0 0 1 .684.949V19a2 2 0 0 1-2 2h-1C9.716 21 3 14.284 3 6V5z")}>
            <input value={form.phone} onChange={e => set("phone", e.target.value.replace(/\D/, ""))}
              placeholder="e.g. 9876543210" maxLength={10} className={inputClass("phone")} />
          </Field>

          {/* Medical Store */}
          <Field label="Medical Store Name" error={errors.ms}
            icon={iconFor("M16 11V7a4 4 0 0 0-8 0v4M5 9h14l1 12H4L5 9z")}>
            <input value={form.ms} onChange={e => set("ms", e.target.value)}
              placeholder="e.g. MedLife Store" className={inputClass("ms")} />
          </Field>

          {/* Address */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">Address</label>
            <div className="relative">
              <span className="absolute left-3 top-3 text-gray-400">
                {iconFor("M17.657 16.657L13.414 20.9a1.998 1.998 0 0 1-2.827 0l-4.244-4.243a8 8 0 1 1 11.314 0z M15 11a3 3 0 1 1-6 0 3 3 0 0 1 6 0z")}
              </span>
              <textarea value={form.address} onChange={e => set("address", e.target.value)}
                placeholder="Full address with city, state and pincode"
                rows={3}
                className={`w-full pl-9 pr-4 py-2.5 rounded-lg border text-sm transition focus:outline-none focus:ring-2 focus:ring-violet-400 resize-none ${errors.address ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50 focus:bg-white"
                  }`} />
            </div>
            {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
          </div>

          {/* Info box */}
          <div className="flex gap-2.5 p-3.5 bg-violet-50 rounded-lg border border-violet-100">
            <svg className="text-violet-400 shrink-0 mt-0.5" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></svg>
            <p className="text-violet-600 text-xs leading-relaxed">GST must be a valid 15-character Indian GST number. Phone must be a 10-digit mobile number starting with 6–9.</p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <button onClick={handleClose} className="flex-1 py-2.5 rounded-lg border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={loading}
            className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-white transition flex items-center justify-center gap-2"
            style={{ background: "linear-gradient(135deg, #6d28d9, #7c3aed)" }}>
            {loading
              ? <svg className="animate-spin" width="15" height="15" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="white" strokeOpacity=".3" strokeWidth="4" /><path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="4" strokeLinecap="round" /></svg>
              : <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg>}
            {loading ? (isEditing ? "Saving..." : "Creating...") : (isEditing ? "Save Changes" : "Add Pharmacy")}
          </button>
        </div>
      </div>
    </>
  );
}

function Pharmacy() {
  const [pharmacies, setPharmacies] = useState(MOCK_PHARMACIES);
  const [panelOpen, setPanelOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [editItem, setEditItem] = useState(null);

  const filtered = pharmacies.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.ms.toLowerCase().includes(search.toLowerCase()) ||
    p.gst.toLowerCase().includes(search.toLowerCase()) ||
    p.phone.includes(search)
  );

  const handleSave = (item) => {
    setPharmacies(prev => {
      const exists = prev.find(p => p._id === item._id);
      return exists ? prev.map(p => p._id === item._id ? item : p) : [item, ...prev];
    });
    setEditItem(null);
  };

  const handleEdit = (item) => { setEditItem(item); setPanelOpen(true); };
  const handleDelete = (id) => { setPharmacies(p => p.filter(x => x._id !== id)); setDeleteId(null); };
  const handleClose = () => { setPanelOpen(false); setEditItem(null); };

  return (
    <div className="min-h-screen bg-gray-50" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        .row-enter { animation: fadeIn 0.3s ease both; }
      `}</style>

      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #6d28d9, #7c3aed)" }}>
            <svg width="16" height="16" fill="none" stroke="white" strokeWidth="2.5" viewBox="0 0 24 24">
              <path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2v-4M9 21H5a2 2 0 0 1-2-2v-4m0 0h18" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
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
            <p className="text-sm text-gray-500 mt-0.5">Manage registered pharmacies and medical stores</p>
          </div>
          <button onClick={() => { setEditItem(null); setPanelOpen(true); }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5"
            style={{ background: "linear-gradient(135deg, #6d28d9, #7c3aed)" }}>
            <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg>
            Add Pharmacy
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: "Total Pharmacies", value: pharmacies.length, icon: "M19 21V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5m-4 0h4", color: "text-violet-600 bg-violet-50" },
            { label: "Medical Stores", value: [...new Set(pharmacies.map(p => p.ms))].length, icon: "M16 11V7a4 4 0 0 0-8 0v4M5 9h14l1 12H4L5 9z", color: "text-sky-600 bg-sky-50" },
            { label: "This Month", value: pharmacies.filter(p => new Date(p.createdAt).getMonth() === new Date().getMonth()).length, icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2z", color: "text-emerald-600 bg-emerald-50" },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl border border-gray-100 px-5 py-4 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${s.color}`}>
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d={s.icon} strokeLinecap="round" strokeLinejoin="round" /></svg>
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
          <svg className="text-gray-400" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, store, GST or phone..."
            className="flex-1 text-sm text-gray-700 placeholder-gray-400 focus:outline-none" />
          {search && <button onClick={() => setSearch("")} className="text-gray-400 hover:text-gray-600 text-xs">✕</button>}
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100" style={{ background: "#fafafa" }}>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Pharmacy</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">GST No.</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Phone</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Medical Store</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Address</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Added</th>
                <th className="px-5 py-3.5"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-16 text-gray-400 text-sm">
                    <div className="flex flex-col items-center gap-2">
                      <svg width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" className="text-gray-300">
                        <path d="M19 21V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5" strokeLinecap="round" />
                      </svg>
                      No pharmacies found
                    </div>
                  </td>
                </tr>
              ) : filtered.map((item, i) => (
                <tr key={item._id}
                  className={`border-b border-gray-50 hover:bg-violet-50/30 transition-colors row-enter ${deleteId === item._id ? "bg-red-50" : ""}`}
                  style={{ animationDelay: `${i * 40}ms` }}>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <PharmacyAvatar name={item.name} />
                      <span className="text-sm font-semibold text-gray-800">{item.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <code className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-md font-mono">{item.gst}</code>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-600">{item.phone}</td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 bg-sky-50 border border-sky-200 px-2.5 py-1 rounded-full">
                      <svg width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M16 11V7a4 4 0 0 0-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                      {item.ms}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="text-xs text-gray-500 max-w-[160px] truncate" title={item.address}>{item.address}</p>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-500">{formatDate(item.createdAt)}</td>
                  <td className="px-5 py-3.5">
                    {deleteId === item._id ? (
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleDelete(item._id)} className="text-xs text-red-600 font-semibold hover:underline">Confirm</button>
                        <button onClick={() => setDeleteId(null)} className="text-xs text-gray-400 hover:underline">Cancel</button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <button onClick={() => handleEdit(item)} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-violet-50 hover:text-violet-600 transition">
                          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                        </button>
                        <button onClick={() => setDeleteId(item._id)} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition">
                          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" /></svg>
                        </button>
                      </div>
                    )}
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

      <AddPharmacyPanel open={panelOpen} onClose={handleClose} onSave={handleSave} editItem={editItem} />
    </div>
  );
}

export default Pharmacy;