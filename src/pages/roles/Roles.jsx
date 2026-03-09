import { useState } from "react";

const ALL_PERMISSIONS = [
  "read", "write", "delete", "update",
  "manage_users", "manage_roles", "manage_settings",
  "view_reports", "export_data", "import_data",
];

const MOCK_ROLES = [
  {
    _id: "69a81345a225a14346b45236",
    name: "admin",
    permissions: ["read", "write", "delete", "manage_users"],
    createdAt: "2026-03-04T10:17:12.498+00:00",
    updatedAt: "2026-03-07T12:31:55.884+00:00",
  },
  {
    _id: "69a81345a225a14346b45237",
    name: "moderator",
    permissions: ["read", "write", "view_reports"],
    createdAt: "2026-03-05T08:00:00.000+00:00",
    updatedAt: "2026-03-06T10:00:00.000+00:00",
  },
  {
    _id: "69a81345a225a14346b45238",
    name: "user",
    permissions: ["read"],
    createdAt: "2026-03-06T09:00:00.000+00:00",
    updatedAt: "2026-03-06T09:00:00.000+00:00",
  },
];

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

const permColors = {
  read: "bg-sky-100 text-sky-700 border-sky-200",
  write: "bg-emerald-100 text-emerald-700 border-emerald-200",
  delete: "bg-red-100 text-red-700 border-red-200",
  update: "bg-amber-100 text-amber-700 border-amber-200",
  manage_users: "bg-violet-100 text-violet-700 border-violet-200",
  manage_roles: "bg-purple-100 text-purple-700 border-purple-200",
  manage_settings: "bg-indigo-100 text-indigo-700 border-indigo-200",
  view_reports: "bg-teal-100 text-teal-700 border-teal-200",
  export_data: "bg-orange-100 text-orange-700 border-orange-200",
  import_data: "bg-pink-100 text-pink-700 border-pink-200",
};

function PermBadge({ perm }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${permColors[perm] || "bg-gray-100 text-gray-600 border-gray-200"}`}>
      {perm.replace(/_/g, " ")}
    </span>
  );
}

function RoleIcon({ name }) {
  const icons = {
    admin: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
    moderator: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
    user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  };
  const colors = {
    admin: "bg-amber-500",
    moderator: "bg-violet-500",
    user: "bg-sky-500",
  };
  const bgColors = ["bg-violet-500", "bg-sky-500", "bg-emerald-500", "bg-amber-500", "bg-rose-500"];
  const bg = colors[name] || bgColors[name.charCodeAt(0) % bgColors.length];
  const path = icons[name] || icons.user;
  return (
    <div className={`w-8 h-8 rounded-full ${bg} flex items-center justify-center`}>
      <svg width="14" height="14" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24"><path d={path} /></svg>
    </div>
  );
}

function AddRolePanel({ open, onClose, onAdd, editRole }) {
  const [name, setName] = useState("");
  const [selectedPerms, setSelectedPerms] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // populate form when editing
  useState(() => {
    if (editRole) {
      setName(editRole.name);
      setSelectedPerms(editRole.permissions);
    } else {
      setName("");
      setSelectedPerms([]);
    }
  }, [editRole]);

  const togglePerm = (p) => {
    setSelectedPerms(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]);
    setErrors(e => ({ ...e, permissions: undefined }));
  };

  const validate = () => {
    const e = {};
    if (!name.trim()) e.name = "Role name is required";
    if (selectedPerms.length === 0) e.permissions = "Select at least one permission";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    setTimeout(() => {
      onAdd({
        _id: editRole?._id || Math.random().toString(36).slice(2),
        name: name.trim().toLowerCase(),
        permissions: selectedPerms,
        createdAt: editRole?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      setName(""); setSelectedPerms([]); setErrors({});
      setLoading(false);
      onClose();
    }, 700);
  };

  const handleClose = () => {
    setName(""); setSelectedPerms([]); setErrors({});
    onClose();
  };

  const isEditing = !!editRole;

  return (
    <>
      <div onClick={handleClose} className="fixed inset-0 z-40 transition-all duration-300"
        style={{ background: open ? "rgba(15,12,30,0.45)" : "transparent", pointerEvents: open ? "auto" : "none", backdropFilter: open ? "blur(2px)" : "none" }} />

      <div className="fixed top-0 right-0 h-full z-50 flex flex-col bg-white shadow-2xl transition-transform duration-300 ease-in-out"
        style={{ width: "460px", transform: open ? "translateX(0)" : "translateX(100%)" }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100"
          style={{ background: "linear-gradient(135deg, #6d28d9 0%, #7c3aed 100%)" }}>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">{isEditing ? "Edit Role" : "Add New Role"}</h2>
            <p className="text-violet-200 text-xs mt-0.5">{isEditing ? "Update role name and permissions" : "Define a role and assign permissions"}</p>
          </div>
          <button onClick={handleClose} className="w-8 h-8 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition">
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Form */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {/* Role Name */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">Role Name</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
              </span>
              <input
                value={name}
                onChange={e => { setName(e.target.value); setErrors(er => ({ ...er, name: undefined })); }}
                placeholder="e.g. manager, editor..."
                className={`w-full pl-9 pr-4 py-2.5 rounded-lg border text-sm transition focus:outline-none focus:ring-2 focus:ring-violet-400 ${errors.name ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50 focus:bg-white"}`}
              />
            </div>
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
          </div>

          {/* Permissions */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">Permissions</label>
              <div className="flex gap-2">
                <button onClick={() => setSelectedPerms(ALL_PERMISSIONS)} className="text-xs text-violet-600 font-semibold hover:underline">Select all</button>
                <span className="text-gray-300">|</span>
                <button onClick={() => setSelectedPerms([])} className="text-xs text-gray-400 font-semibold hover:underline">Clear</button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {ALL_PERMISSIONS.map(p => {
                const checked = selectedPerms.includes(p);
                return (
                  <button key={p} onClick={() => togglePerm(p)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-left transition ${checked ? "border-violet-400 bg-violet-50" : "border-gray-200 bg-gray-50 hover:border-violet-300"}`}>
                    <div className={`w-4 h-4 rounded flex items-center justify-center border-2 flex-shrink-0 transition ${checked ? "bg-violet-600 border-violet-600" : "border-gray-300"}`}>
                      {checked && <svg width="10" height="10" fill="none" stroke="white" strokeWidth="3" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" /></svg>}
                    </div>
                    <span className={`text-xs font-medium capitalize ${checked ? "text-violet-700" : "text-gray-600"}`}>{p.replace(/_/g, " ")}</span>
                  </button>
                );
              })}
            </div>
            {errors.permissions && <p className="text-red-500 text-xs mt-2">{errors.permissions}</p>}
            {selectedPerms.length > 0 && (
              <p className="text-violet-600 text-xs mt-2 font-medium">{selectedPerms.length} permission{selectedPerms.length > 1 ? "s" : ""} selected</p>
            )}
          </div>

          {/* Info */}
          <div className="flex gap-2.5 p-3.5 bg-violet-50 rounded-lg border border-violet-100">
            <svg className="text-violet-400 shrink-0 mt-0.5" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></svg>
            <p className="text-violet-600 text-xs leading-relaxed">Roles define what actions users can perform. Assign this role to users from the Users page.</p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <button onClick={handleClose} className="flex-1 py-2.5 rounded-lg border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition">Cancel</button>
          <button onClick={handleSubmit} disabled={loading}
            className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-white transition flex items-center justify-center gap-2"
            style={{ background: "linear-gradient(135deg, #6d28d9, #7c3aed)" }}>
            {loading
              ? <svg className="animate-spin" width="15" height="15" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="white" strokeOpacity=".3" strokeWidth="4" /><path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="4" strokeLinecap="round" /></svg>
              : <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg>}
            {loading ? (isEditing ? "Saving..." : "Creating...") : (isEditing ? "Save Changes" : "Create Role")}
          </button>
        </div>
      </div>
    </>
  );
}

function Roles() {
  const [roles, setRoles] = useState(MOCK_ROLES);
  const [panelOpen, setPanelOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [editRole, setEditRole] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  const filtered = roles.filter(r =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.permissions.some(p => p.includes(search.toLowerCase()))
  );

  const handleAdd = (role) => {
    setRoles(prev => {
      const exists = prev.find(r => r._id === role._id);
      return exists ? prev.map(r => r._id === role._id ? role : r) : [role, ...prev];
    });
    setEditRole(null);
  };

  const handleEdit = (role) => { setEditRole(role); setPanelOpen(true); };
  const handleDelete = (id) => { setRoles(r => r.filter(x => x._id !== id)); setDeleteId(null); };
  const handleClose = () => { setPanelOpen(false); setEditRole(null); };

  const totalPerms = [...new Set(roles.flatMap(r => r.permissions))].length;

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
            <svg width="16" height="16" fill="none" stroke="white" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
          </div>
          <span className="font-bold text-gray-800 text-base">Role Management</span>
        </div>
        <div className="text-xs text-gray-400">{roles.length} total roles</div>
      </div>

      <div className="px-8 py-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Roles</h1>
            <p className="text-sm text-gray-500 mt-0.5">Manage roles and their permissions</p>
          </div>
          <button onClick={() => { setEditRole(null); setPanelOpen(true); }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5"
            style={{ background: "linear-gradient(135deg, #6d28d9, #7c3aed)" }}>
            <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg>
            Add Role
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: "Total Roles", value: roles.length, icon: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z", color: "text-violet-600 bg-violet-50" },
            { label: "Permissions Used", value: totalPerms, icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0 1 12 2.944a11.955 11.955 0 0 1-8.618 3.04A12.02 12.02 0 0 0 3 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z", color: "text-emerald-600 bg-emerald-50" },
            { label: "Avg Permissions", value: roles.length ? Math.round(roles.reduce((s, r) => s + r.permissions.length, 0) / roles.length) : 0, icon: "M9 19v-6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2zm0 0V9a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v10m-6 0a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2m0 0V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2z", color: "text-sky-600 bg-sky-50" },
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
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by role name or permission..."
            className="flex-1 text-sm text-gray-700 placeholder-gray-400 focus:outline-none" />
          {search && <button onClick={() => setSearch("")} className="text-gray-400 hover:text-gray-600 text-xs">✕</button>}
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100" style={{ background: "#fafafa" }}>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Permissions</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Created</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Updated</th>
                <th className="px-5 py-3.5"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-16 text-gray-400 text-sm">
                    <div className="flex flex-col items-center gap-2">
                      <svg width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" className="text-gray-300"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                      No roles found
                    </div>
                  </td>
                </tr>
              ) : filtered.map((role, i) => {
                const isExpanded = expandedId === role._id;
                const visiblePerms = isExpanded ? role.permissions : role.permissions.slice(0, 3);
                const extra = role.permissions.length - 3;
                return (
                  <tr key={role._id}
                    className={`border-b border-gray-50 hover:bg-violet-50/30 transition-colors row-enter ${deleteId === role._id ? "bg-red-50" : ""}`}
                    style={{ animationDelay: `${i * 40}ms` }}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <RoleIcon name={role.name} />
                        <span className="text-sm font-semibold text-gray-800 capitalize">{role.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1 items-center">
                        {visiblePerms.map(p => <PermBadge key={p} perm={p} />)}
                        {!isExpanded && extra > 0 && (
                          <button onClick={() => setExpandedId(role._id)}
                            className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border bg-gray-100 text-gray-500 border-gray-200 hover:bg-violet-50 hover:text-violet-600 hover:border-violet-200 transition">
                            +{extra} more
                          </button>
                        )}
                        {isExpanded && (
                          <button onClick={() => setExpandedId(null)}
                            className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200 transition">
                            show less
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-500">{formatDate(role.createdAt)}</td>
                    <td className="px-5 py-4 text-sm text-gray-500">{formatDate(role.updatedAt)}</td>
                    <td className="px-5 py-4">
                      {deleteId === role._id ? (
                        <div className="flex items-center gap-2">
                          <button onClick={() => handleDelete(role._id)} className="text-xs text-red-600 font-semibold hover:underline">Confirm</button>
                          <button onClick={() => setDeleteId(null)} className="text-xs text-gray-400 hover:underline">Cancel</button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1">
                          <button onClick={() => handleEdit(role)} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-violet-50 hover:text-violet-600 transition">
                            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                          </button>
                          <button onClick={() => setDeleteId(role._id)} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition">
                            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" /></svg>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filtered.length > 0 && (
          <p className="text-xs text-gray-400 mt-3 text-right">Showing {filtered.length} of {roles.length} roles</p>
        )}
      </div>

      <AddRolePanel open={panelOpen} onClose={handleClose} onAdd={handleAdd} editRole={editRole} />
    </div>
  );
}

export default Roles;
