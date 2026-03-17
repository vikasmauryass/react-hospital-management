import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addUser, getUsers, removeUser } from "../../features/users/userSlice";

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

function Badge({ role }) {
  const colors = {
    admin: "bg-violet-100 text-violet-700 border-violet-200",
    user: "bg-sky-100 text-sky-700 border-sky-200",
    moderator: "bg-amber-100 text-amber-700 border-amber-200",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${colors[role] || "bg-gray-100 text-gray-600 border-gray-200"}`}>
      {role}
    </span>
  );
}

function Avatar({ name }) {
  const initials = name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
  const colors = ["bg-violet-500", "bg-sky-500", "bg-emerald-500", "bg-amber-500", "bg-rose-500"];
  const color = colors[name.charCodeAt(0) % colors.length];
  return (
    <div className={`w-8 h-8 rounded-full ${color} flex items-center justify-center text-white text-xs font-bold`}>
      {initials}
    </div>
  );
}

function AddUserPanel({ open, onClose, onAdd, loading }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", roleId: "", pharmacyId: "" });
  const [errors, setErrors] = useState({});

  // Roles
  const [roles, setRoles] = useState([]);
  const [rolesLoading, setRolesLoading] = useState(false);
  const [rolesError, setRolesError] = useState("");

  // Pharmacies
  const [pharmacies, setPharmacies] = useState([]);
  const [pharmaciesLoading, setPharmaciesLoading] = useState(false);
  const [pharmaciesError, setPharmaciesError] = useState("");

  // Fetch roles + pharmacies when panel opens
  useEffect(() => {
    if (!open) return;

    setRolesLoading(true);
    setRolesError("");
    fetch("http://localhost:5000/api/roles")
      .then(res => { if (!res.ok) throw new Error("Failed to fetch roles"); return res.json(); })
      .then(data => {
        setRoles(data);
        if (data.length > 0) setForm(f => ({ ...f, roleId: f.roleId || data[0]._id }));
      })
      .catch(err => setRolesError(err.message))
      .finally(() => setRolesLoading(false));

    setPharmaciesLoading(true);
    setPharmaciesError("");
    fetch("http://localhost:5000/api/pharmacy")
      .then(res => { if (!res.ok) throw new Error("Failed to fetch pharmacies"); return res.json(); })
      .then(data => setPharmacies(data))
      .catch(err => setPharmaciesError(err.message))
      .finally(() => setPharmaciesLoading(false));
  }, [open]);

  // Reset form when panel closes
  useEffect(() => {
    if (!open) {
      setForm({ name: "", email: "", password: "", roleId: "", pharmacyId: "" });
      setErrors({});
    }
  }, [open]);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Invalid email";
    if (!form.password) e.password = "Password is required";
    else if (form.password.length < 6) e.password = "Min 6 characters";
    if (!form.roleId) e.roleId = "Please select a role";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    onAdd(form);
  };

  const handleChange = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: undefined }));
  };

  return (
    <>
      {/* Backdrop */}
      <div onClick={onClose} className="fixed inset-0 z-40 transition-all duration-300"
        style={{ background: open ? "rgba(15,12,30,0.45)" : "transparent", pointerEvents: open ? "auto" : "none", backdropFilter: open ? "blur(2px)" : "none" }} />

      {/* Slide-over panel */}
      <div className="fixed top-0 right-0 h-full z-50 flex flex-col bg-white shadow-2xl transition-transform duration-300 ease-in-out"
        style={{ width: "420px", transform: open ? "translateX(0)" : "translateX(100%)" }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100"
          style={{ background: "linear-gradient(135deg, #6d28d9 0%, #7c3aed 100%)" }}>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Add New User</h2>
            <p className="text-violet-200 text-xs mt-0.5">Fill in the details to create an account</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition">
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Form */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">

          {/* Name */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">Full Name</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
              </span>
              <input value={form.name} onChange={e => handleChange("name", e.target.value)} placeholder="Vikas Kumar"
                className={`w-full pl-9 pr-4 py-2.5 rounded-lg border text-sm transition focus:outline-none focus:ring-2 focus:ring-violet-400 ${errors.name ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50 focus:bg-white"}`} />
            </div>
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 7L2 7" /></svg>
              </span>
              <input type="email" value={form.email} onChange={e => handleChange("email", e.target.value)} placeholder="user@example.com"
                className={`w-full pl-9 pr-4 py-2.5 rounded-lg border text-sm transition focus:outline-none focus:ring-2 focus:ring-violet-400 ${errors.email ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50 focus:bg-white"}`} />
            </div>
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">Password</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
              </span>
              <input type="password" value={form.password} onChange={e => handleChange("password", e.target.value)} placeholder="Min. 6 characters"
                className={`w-full pl-9 pr-4 py-2.5 rounded-lg border text-sm transition focus:outline-none focus:ring-2 focus:ring-violet-400 ${errors.password ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50 focus:bg-white"}`} />
            </div>
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
          </div>

          {/* ── Pharmacy dropdown ──────────────────────────────── */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
              Pharmacy{" "}
              <span className="text-gray-300 font-normal normal-case tracking-normal">(optional)</span>
            </label>

            {pharmaciesLoading && (
              <div className="flex items-center gap-2 py-3 text-gray-400 text-xs">
                <svg className="animate-spin" width="14" height="14" fill="none" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity=".3" strokeWidth="4" />
                  <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                </svg>
                Loading pharmacies...
              </div>
            )}

            {pharmaciesError && (
              <div className="flex items-center gap-2 p-3 bg-red-50 rounded-lg border border-red-100 text-red-500 text-xs">
                <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></svg>
                {pharmaciesError}
              </div>
            )}

            {!pharmaciesLoading && !pharmaciesError && (
              pharmacies.length === 0
                ? <p className="text-xs text-gray-400 py-2">No pharmacies found. Add one from the Pharmacy page first.</p>
                : (
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                      <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                        <path d="M9 22V12h6v10" />
                      </svg>
                    </span>
                    <select
                      value={form.pharmacyId}
                      onChange={e => handleChange("pharmacyId", e.target.value)}
                      className="w-full pl-9 pr-8 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:bg-white appearance-none transition cursor-pointer"
                    >
                      <option value="">— No pharmacy —</option>
                      {pharmacies.map(ph => (
                        <option key={ph._id} value={ph._id}>
                          {ph.name}{ph.address ? ` · ${ph.address}` : ""}
                        </option>
                      ))}
                    </select>
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                      <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg>
                    </span>
                  </div>
                )
            )}
          </div>
          {/* ───────────────────────────────────────────────────── */}
          {/* Role */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">Role</label>
            {rolesLoading && (
              <div className="flex items-center gap-2 py-3 text-gray-400 text-xs">
                <svg className="animate-spin" width="14" height="14" fill="none" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity=".3" strokeWidth="4" />
                  <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                </svg>
                Loading roles...
              </div>
            )}
            {rolesError && (
              <div className="flex items-center gap-2 p-3 bg-red-50 rounded-lg border border-red-100 text-red-500 text-xs">
                <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></svg>
                {rolesError}
              </div>
            )}
            {!rolesLoading && !rolesError && (
              <div className={`grid gap-2 ${roles.length <= 3 ? "grid-cols-3" : "grid-cols-2"}`}>
                {roles.map(role => (
                  <button key={role._id} type="button" onClick={() => handleChange("roleId", role._id)}
                    className={`py-2.5 px-3 rounded-lg border text-xs font-semibold capitalize transition text-left ${form.roleId === role._id ? "border-violet-500 bg-violet-50 text-violet-700" : "border-gray-200 bg-gray-50 text-gray-500 hover:border-violet-300"}`}>
                    <div className="flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 transition-colors ${form.roleId === role._id ? "bg-violet-500" : "bg-gray-300"}`} />
                      {role.name}
                    </div>
                    {role.permissions?.length > 0 && (
                      <div className="text-[10px] text-gray-400 mt-0.5 ml-3">
                        {[...new Set(role.permissions.map(p => p._id))].length} permissions
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
            {errors.roleId && <p className="text-red-500 text-xs mt-1">{errors.roleId}</p>}
          </div>


          {/* Info box */}
          <div className="flex gap-2.5 p-3.5 bg-violet-50 rounded-lg border border-violet-100">
            <svg className="text-violet-400 shrink-0 mt-0.5" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></svg>
            <p className="text-violet-600 text-xs leading-relaxed">Password is hashed with bcrypt before storing. Pharmacy is optional and can be changed later.</p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-lg border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition">Cancel</button>
          <button onClick={handleSubmit} disabled={loading || rolesLoading}
            className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-white transition flex items-center justify-center gap-2 disabled:opacity-60"
            style={{ background: "linear-gradient(135deg, #6d28d9, #7c3aed)" }}>
            {loading
              ? <svg className="animate-spin" width="15" height="15" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="white" strokeOpacity=".3" strokeWidth="4" /><path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="4" strokeLinecap="round" /></svg>
              : <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg>}
            {loading ? "Creating..." : "Create User"}
          </button>
        </div>
      </div>
    </>
  );
}

function Users() {
  const dispatch = useDispatch();
  const { list: users, loading, creating, error } = useSelector(s => s.users);

  const [panelOpen, setPanelOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => { dispatch(getUsers()); }, [dispatch]);

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = (formData) => {
    dispatch(addUser({
      name: formData.name,
      email: formData.email,
      password: formData.password,
      roleId: formData.roleId,
      pharmacyId: formData.pharmacyId || undefined, // only send if selected
    })).unwrap()
      .then(() => setPanelOpen(false))
      .catch(() => { });
  };

  const handleDelete = (id) => {
    dispatch(removeUser(id)).unwrap().then(() => setDeleteId(null));
  };

  return (
    <div className="min-h-screen bg-gray-50" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        .row-enter { animation: fadeIn 0.3s ease; }
      `}</style>

      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #6d28d9, #7c3aed)" }}>
            <svg width="16" height="16" fill="none" stroke="white" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>
          </div>
          <span className="font-bold text-gray-800 text-base">User Management</span>
        </div>
        <div className="text-xs text-gray-400">{users.length} total users</div>
      </div>

      <div className="px-8 py-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Users</h1>
            <p className="text-sm text-gray-500 mt-0.5">Manage accounts, roles, and permissions</p>
          </div>
          <button onClick={() => setPanelOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5"
            style={{ background: "linear-gradient(135deg, #6d28d9, #7c3aed)" }}>
            <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg>
            Add User
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: "Total Users", value: users.length, icon: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", color: "text-violet-600 bg-violet-50" },
            { label: "Admins", value: users.filter(u => u.roles?.some(r => (r.name || r) === "admin")).length, icon: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z", color: "text-amber-600 bg-amber-50" },
            { label: "This Month", value: users.filter(u => new Date(u.createdAt).getMonth() === new Date().getMonth()).length, icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2z", color: "text-sky-600 bg-sky-50" },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl border border-gray-100 px-5 py-4 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${s.color}`}>
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d={s.icon} /></svg>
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
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..."
            className="flex-1 text-sm text-gray-700 placeholder-gray-400 focus:outline-none" />
          {search && <button onClick={() => setSearch("")} className="text-gray-400 hover:text-gray-600 text-xs">✕</button>}
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100" style={{ background: "#fafafa" }}>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Email</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Pharmacy</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Joined</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Updated</th>
                <th className="px-5 py-3.5"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-16 text-gray-400 text-sm">
                    <div className="flex flex-col items-center gap-2">
                      <svg width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" className="text-gray-300">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                      </svg>
                      No users found
                    </div>
                  </td>
                </tr>
              ) : filtered.map((user, i) => (
                <tr key={user._id}
                  className={`border-b border-gray-50 hover:bg-violet-50/30 transition-colors row-enter ${deleteId === user._id ? "bg-red-50" : ""}`}
                  style={{ animationDelay: `${i * 40}ms` }}>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar name={user.name} />
                      <span className="text-sm font-semibold text-gray-800 capitalize">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-500">{user.email}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap gap-1">
                      {user.roles?.map(r => <Badge key={r._id || r} role={r.name || r} />)}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    {user.pharmacy?.name
                      ? (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <svg width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M9 22V12h6v10" />
                          </svg>
                          {user.pharmacy.name}
                        </span>
                      )
                      : <span className="text-gray-300 text-sm italic">—</span>}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-500">{formatDate(user.createdAt)}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-500">{formatDate(user.updatedAt)}</td>
                  <td className="px-5 py-3.5">
                    {deleteId === user._id ? (
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleDelete(user._id)} className="text-xs text-red-600 font-semibold hover:underline">Confirm</button>
                        <button onClick={() => setDeleteId(null)} className="text-xs text-gray-400 hover:underline">Cancel</button>
                      </div>
                    ) : (
                      <button onClick={() => setDeleteId(user._id)} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition">
                        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" /></svg>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length > 0 && (
          <p className="text-xs text-gray-400 mt-3 text-right">Showing {filtered.length} of {users.length} users</p>
        )}
      </div>

      <AddUserPanel open={panelOpen} onClose={() => setPanelOpen(false)} onAdd={handleAdd} loading={creating} />
    </div>
  );
}

export default Users;