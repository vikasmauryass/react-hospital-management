import { useCallback, useEffect, useState } from "react";
import api from "../../api/Apiservice";

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

function Avatar({ name }) {
  const initials = (name || "?").split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
  const colors = ["bg-violet-500", "bg-sky-500", "bg-emerald-500", "bg-amber-500", "bg-rose-500", "bg-teal-500"];
  const color = colors[(name || "").charCodeAt(0) % colors.length];
  return (
    <div className={`w-8 h-8 rounded-full ${color} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
      {initials}
    </div>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ toasts }) {
  return (
    <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => (
        <div key={t.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl text-sm font-medium text-white ${t.type === "success" ? "bg-emerald-500" : "bg-red-500"}`}
          style={{ animation: "slideUp 0.3s ease" }}>
          {t.type === "success"
            ? <svg width="15" height="15" fill="none" stroke="white" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" /></svg>
            : <svg width="15" height="15" fill="none" stroke="white" strokeWidth="2.5" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></svg>}
          {t.message}
        </div>
      ))}
    </div>
  );
}

// ─── Confirm Delete Dialog ────────────────────────────────────────────────────
function ConfirmDialog({ open, name, onConfirm, onCancel, loading }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center"
      style={{ background: "rgba(15,12,30,0.5)", backdropFilter: "blur(3px)" }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4" style={{ animation: "fadeIn 0.2s ease" }}>
        <div className="p-6">
          <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
            <svg width="20" height="20" fill="none" stroke="#ef4444" strokeWidth="2" viewBox="0 0 24 24">
              <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" />
            </svg>
          </div>
          <h3 className="text-base font-bold text-gray-800 text-center">Delete Doctor?</h3>
          <p className="text-sm text-gray-500 text-center mt-1.5">
            <span className="font-semibold text-gray-700">"{name}"</span> and their login account will be permanently removed.
          </p>
        </div>
        <div className="flex border-t border-gray-100">
          <button onClick={onCancel} className="flex-1 py-3.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition">Cancel</button>
          <div className="w-px bg-gray-100" />
          <button onClick={onConfirm} disabled={loading}
            className="flex-1 py-3.5 text-sm font-semibold text-red-500 hover:bg-red-50 transition flex items-center justify-center gap-2">
            {loading && <svg className="animate-spin" width="14" height="14" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity=".3" strokeWidth="4" /><path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg>}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Add / Edit Panel ─────────────────────────────────────────────────────────
const EMPTY = {
  name: "", email: "", phone: "", password: "", confirmPassword: "",
  consultationFees: "", qualification: "", specialist: "", pharmacyId: "",
};

function DoctorPanel({ open, onClose, onSave, editDoctor }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Pharmacies for dropdown
  const [pharmacies, setPharmacies] = useState([]);
  const [pharmaciesLoading, setPharmaciesLoading] = useState(false);

  const isEditing = !!editDoctor;

  useEffect(() => {
    if (open) {
      setForm(isEditing ? {
        name: editDoctor.name || "",
        email: editDoctor.email || "",
        phone: editDoctor.phoneno || "",
        password: "",
        confirmPassword: "",
        consultationFees: editDoctor.fees ?? "",
        qualification: editDoctor.degree || "",
        specialist: editDoctor.specialist || "",
        pharmacyId: editDoctor.pharmacy?._id || editDoctor.pharmacy || "",
      } : EMPTY);
      setErrors({});
      setApiError("");

      // Fetch pharmacies
      setPharmaciesLoading(true);
      api.get("/pharmacy")
        .then(data => setPharmacies(Array.isArray(data) ? data : []))
        .catch(() => { })
        .finally(() => setPharmaciesLoading(false));
    }
  }, [open, editDoctor]);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Invalid email";
    if (!form.phone.trim()) e.phone = "Phone is required";
    if (!form.consultationFees) e.consultationFees = "Consultation fees required";
    if (!isEditing) {
      if (!form.password) e.password = "Password is required";
      else if (form.password.length < 6) e.password = "Min 6 characters";
      if (!form.confirmPassword) e.confirmPassword = "Please confirm password";
      else if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords do not match";
    } else if (form.password) {
      if (form.password.length < 6) e.password = "Min 6 characters";
      if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords do not match";
    }
    return e;
  };

  const handleChange = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: undefined }));
    setApiError("");
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    setApiError("");
    try {
      const payload = { ...form };
      if (isEditing && !payload.password) {
        delete payload.password;
        delete payload.confirmPassword;
      }
      if (!payload.pharmacyId) delete payload.pharmacyId;

      let result;
      if (isEditing) {
        result = await api.put(`/doctors/${editDoctor._id}`, payload);
      } else {
        result = await api.post("/doctors", payload);
      }
      onSave(result, isEditing);
      onClose();
    } catch (err) {
      setApiError(err?.response?.data?.error || err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { key: "name", label: "Full Name", placeholder: "Dr. Rajesh Kumar", type: "text", required: true, icon: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" },
    { key: "email", label: "Email Address", placeholder: "doctor@hospital.com", type: "email", required: true, icon: "M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6" },
    { key: "phone", label: "Phone", placeholder: "+91 98765 43210", type: "text", required: true, icon: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.6 19.79 19.79 0 0 1 1.58 5a2 2 0 0 1 1.94-2.18h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 10.4a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" },
    { key: "consultationFees", label: "Consultation Fees", placeholder: "500", type: "number", required: true, icon: "M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" },
    { key: "qualification", label: "Qualification", placeholder: "MBBS, MD", type: "text", required: false, icon: "M22 10v6M2 10l10-5 10 5-10 5z M6 12v5c3 3 9 3 12 0v-5" },
    { key: "specialist", label: "Specialist", placeholder: "Cardiologist", type: "text", required: false, icon: "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" },
  ];

  return (
    <>
      <div onClick={onClose} className="fixed inset-0 z-40 transition-all duration-300"
        style={{ background: open ? "rgba(15,12,30,0.45)" : "transparent", pointerEvents: open ? "auto" : "none", backdropFilter: open ? "blur(2px)" : "none" }} />

      <div className="fixed top-0 right-0 h-full z-50 flex flex-col bg-white shadow-2xl transition-transform duration-300 ease-in-out"
        style={{ width: "460px", transform: open ? "translateX(0)" : "translateX(100%)" }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100"
          style={{ background: "linear-gradient(135deg, #6d28d9 0%, #7c3aed 100%)" }}>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">{isEditing ? "Edit Doctor" : "Add Doctor"}</h2>
            <p className="text-violet-200 text-xs mt-0.5">{isEditing ? "Update doctor details" : "Register a new doctor"}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition">
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Form */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">

          {apiError && (
            <div className="flex items-center gap-2.5 p-3 bg-red-50 border border-red-200 rounded-lg">
              <svg width="14" height="14" fill="none" stroke="#ef4444" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></svg>
              <p className="text-red-600 text-xs font-medium">{apiError}</p>
            </div>
          )}

          {/* Standard fields */}
          {fields.map(({ key, label, placeholder, type, required, icon }) => (
            <div key={key}>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                {label} {required && <span className="text-red-400">*</span>}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d={icon} strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
                <input
                  type={type}
                  value={form[key]}
                  onChange={e => handleChange(key, e.target.value)}
                  placeholder={placeholder}
                  className={`w-full pl-9 pr-4 py-2.5 rounded-lg border text-sm transition focus:outline-none focus:ring-2 focus:ring-violet-400 ${errors[key] ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50 focus:bg-white"}`}
                />
              </div>
              {errors[key] && <p className="text-red-500 text-xs mt-1">{errors[key]}</p>}
            </div>
          ))}

          {/* Pharmacy dropdown */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
              Pharmacy <span className="text-gray-300 font-normal normal-case">(optional)</span>
            </label>
            {pharmaciesLoading ? (
              <div className="flex items-center gap-2 py-2 text-gray-400 text-xs">
                <svg className="animate-spin" width="13" height="13" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity=".3" strokeWidth="4" /><path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg>
                Loading pharmacies...
              </div>
            ) : (
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" strokeLinecap="round" strokeLinejoin="round" /><path d="M9 22V12h6v10" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
                <select
                  value={form.pharmacyId}
                  onChange={e => handleChange("pharmacyId", e.target.value)}
                  className="w-full pl-9 pr-8 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:bg-white appearance-none transition cursor-pointer">
                  <option value="">— No pharmacy —</option>
                  {pharmacies.map(ph => <option key={ph._id} value={ph._id}>{ph.name}</option>)}
                </select>
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                  <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg>
                </span>
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 py-1">
            <div className="flex-1 h-px bg-gray-100" />
            <span className="text-xs text-gray-400 font-medium">Login Credentials</span>
            <div className="flex-1 h-px bg-gray-100" />
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
              Password {!isEditing && <span className="text-red-400">*</span>}
              {isEditing && <span className="text-gray-300 font-normal normal-case ml-1">(leave blank to keep current)</span>}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
              </span>
              <input
                type={showPass ? "text" : "password"}
                value={form.password}
                onChange={e => handleChange("password", e.target.value)}
                placeholder="Min. 6 characters"
                className={`w-full pl-9 pr-10 py-2.5 rounded-lg border text-sm transition focus:outline-none focus:ring-2 focus:ring-violet-400 ${errors.password ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50 focus:bg-white"}`}
              />
              <button type="button" onClick={() => setShowPass(s => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition">
                {showPass
                  ? <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22" /></svg>
                  : <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>}
              </button>
            </div>
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
              Confirm Password {!isEditing && <span className="text-red-400">*</span>}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0 1 12 2.944a11.955 11.955 0 0 1-8.618 3.04A12.02 12.02 0 0 0 3 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
              </span>
              <input
                type={showConfirm ? "text" : "password"}
                value={form.confirmPassword}
                onChange={e => handleChange("confirmPassword", e.target.value)}
                placeholder="Re-enter password"
                className={`w-full pl-9 pr-10 py-2.5 rounded-lg border text-sm transition focus:outline-none focus:ring-2 focus:ring-violet-400 ${errors.confirmPassword ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50 focus:bg-white"}`}
              />
              <button type="button" onClick={() => setShowConfirm(s => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition">
                {showConfirm
                  ? <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22" /></svg>
                  : <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>}
              </button>
            </div>
            {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
          </div>

          {/* Info */}
          <div className="flex gap-2.5 p-3.5 bg-violet-50 rounded-lg border border-violet-100">
            <svg className="text-violet-400 shrink-0 mt-0.5" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></svg>
            <p className="text-violet-600 text-xs leading-relaxed">
              A login account will be created automatically using the email and password. The password is hashed before storing.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-lg border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition">Cancel</button>
          <button onClick={handleSubmit} disabled={loading}
            className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-white transition flex items-center justify-center gap-2 disabled:opacity-60"
            style={{ background: "linear-gradient(135deg, #6d28d9, #7c3aed)" }}>
            {loading
              ? <svg className="animate-spin" width="15" height="15" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="white" strokeOpacity=".3" strokeWidth="4" /><path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="4" strokeLinecap="round" /></svg>
              : <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg>}
            {loading ? (isEditing ? "Saving..." : "Creating...") : (isEditing ? "Save Changes" : "Add Doctor")}
          </button>
        </div>
      </div>
    </>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [panelOpen, setPanelOpen] = useState(false);
  const [editDoctor, setEditDoctor] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [toasts, setToasts] = useState([]);

  const toast = (message, type = "success") => {
    const id = Date.now();
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  };

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.get("/doctors");
      setDoctors(Array.isArray(data) ? data : []);
    } catch {
      toast("Failed to load doctors", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDoctors(); }, [fetchDoctors]);

  const handleSave = (doctor, isEditing) => {
    if (isEditing) {
      setDoctors(d => d.map(x => x._id === doctor._id ? doctor : x));
      toast("Doctor updated successfully");
    } else {
      setDoctors(d => [doctor, ...d]);
      toast("Doctor added successfully");
    }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await api.delete(`/doctors/${deleteTarget._id}`);
      setDoctors(d => d.filter(x => x._id !== deleteTarget._id));
      toast("Doctor deleted");
    } catch {
      toast("Failed to delete doctor", "error");
    } finally {
      setDeleteLoading(false);
      setDeleteTarget(null);
    }
  };

  const handleEdit = (doc) => { setEditDoctor(doc); setPanelOpen(true); };
  const handleClose = () => { setPanelOpen(false); setEditDoctor(null); };

  const filtered = doctors.filter(d =>
    [d.name, d.email, d.phoneno, d.specialist, d.degree]
      .some(f => f?.toLowerCase().includes(search.toLowerCase()))
  );

  // Stats
  const specialists = [...new Set(doctors.map(d => d.specialist).filter(Boolean))].length;
  const avgFees = doctors.length
    ? Math.round(doctors.reduce((s, d) => s + (d.fees || 0), 0) / doctors.length)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes fadeIn  { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        @keyframes slideUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        .row-enter { animation: fadeIn 0.3s ease; }
        .spin { animation: spin 0.8s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #6d28d9, #7c3aed)" }}>
            <svg width="16" height="16" fill="none" stroke="white" strokeWidth="2.5" viewBox="0 0 24 24">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="font-bold text-gray-800 text-base">Doctor Management</span>
        </div>
        <div className="text-xs text-gray-400">{doctors.length} total doctors</div>
      </div>

      <div className="px-8 py-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Doctors</h1>
            <p className="text-sm text-gray-500 mt-0.5">Manage doctor profiles and login accounts</p>
          </div>
          <button onClick={() => { setEditDoctor(null); setPanelOpen(true); }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5"
            style={{ background: "linear-gradient(135deg, #6d28d9, #7c3aed)" }}>
            <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg>
            Add Doctor
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: "Total Doctors", value: doctors.length, icon: "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z", color: "text-violet-600 bg-violet-50" },
            { label: "Specialisations", value: specialists, icon: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z", color: "text-sky-600 bg-sky-50" },
            { label: "Avg Fees (₹)", value: `₹${avgFees}`, icon: "M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6", color: "text-emerald-600 bg-emerald-50" },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl border border-gray-100 px-5 py-4 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${s.color}`}>
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d={s.icon} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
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
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email, specialist..."
            className="flex-1 text-sm text-gray-700 placeholder-gray-400 focus:outline-none" />
          {search && <button onClick={() => setSearch("")} className="text-gray-400 hover:text-gray-600 text-xs">✕</button>}
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100" style={{ background: "#fafafa" }}>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Doctor</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Specialist</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Qualification</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Fees</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Pharmacy</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Joined</th>
                <th className="px-5 py-3.5"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="text-center py-16">
                    <div className="flex flex-col items-center gap-3">
                      <svg className="spin" width="24" height="24" fill="none" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10" stroke="#e5e7eb" strokeWidth="4" />
                        <path d="M12 2a10 10 0 0 1 10 10" stroke="#7c3aed" strokeWidth="4" strokeLinecap="round" />
                      </svg>
                      <p className="text-gray-400 text-sm">Loading doctors...</p>
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-16">
                    <div className="flex flex-col items-center gap-2">
                      <svg width="32" height="32" fill="none" stroke="#d1d5db" strokeWidth="1.5" viewBox="0 0 24 24">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <p className="text-gray-400 text-sm">{search ? "No results found" : "No doctors added yet"}</p>
                      {!search && (
                        <button onClick={() => setPanelOpen(true)} className="mt-1 text-xs font-semibold text-violet-600 hover:underline">
                          Add your first doctor
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : filtered.map((doc, i) => (
                <tr key={doc._id}
                  className="border-b border-gray-50 hover:bg-violet-50/30 transition-colors row-enter"
                  style={{ animationDelay: `${i * 35}ms` }}>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar name={doc.name} />
                      <span className="text-sm font-semibold text-gray-800">{doc.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="text-sm text-gray-600">{doc.email}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{doc.phoneno || "—"}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    {doc.specialist
                      ? <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200">{doc.specialist}</span>
                      : <span className="text-gray-300 text-sm italic">—</span>}
                  </td>
                  <td className="px-5 py-3.5">
                    {doc.degree
                      ? <code className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-md">{doc.degree}</code>
                      : <span className="text-gray-300 text-sm italic">—</span>}
                  </td>
                  <td className="px-5 py-3.5">
                    {doc.fees != null
                      ? <span className="text-sm font-semibold text-emerald-600">₹{doc.fees}</span>
                      : <span className="text-gray-300 text-sm italic">—</span>}
                  </td>
                  <td className="px-5 py-3.5">
                    {doc.pharmacy?.name
                      ? <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <svg width="9" height="9" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" strokeLinecap="round" strokeLinejoin="round" /><path d="M9 22V12h6v10" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        {doc.pharmacy.name}
                      </span>
                      : <span className="text-gray-300 text-sm italic">—</span>}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-500">{formatDate(doc.createdAt)}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleEdit(doc)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-violet-50 hover:text-violet-600 transition">
                        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                      </button>
                      <button onClick={() => setDeleteTarget(doc)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition">
                        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length > 0 && (
          <p className="text-xs text-gray-400 mt-3 text-right">Showing {filtered.length} of {doctors.length} doctors</p>
        )}
      </div>

      <DoctorPanel open={panelOpen} onClose={handleClose} onSave={handleSave} editDoctor={editDoctor} />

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

export default Doctors;