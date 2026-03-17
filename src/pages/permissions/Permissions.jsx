import { useEffect, useRef, useState } from "react";

const API = "http://localhost:5000/api/permissions";

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

const colorPalette = [
  "bg-violet-100 text-violet-700 border-violet-200",
  "bg-sky-100 text-sky-700 border-sky-200",
  "bg-emerald-100 text-emerald-700 border-emerald-200",
  "bg-amber-100 text-amber-700 border-amber-200",
  "bg-rose-100 text-rose-700 border-rose-200",
  "bg-teal-100 text-teal-700 border-teal-200",
  "bg-indigo-100 text-indigo-700 border-indigo-200",
  "bg-orange-100 text-orange-700 border-orange-200",
];

function getColor(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colorPalette[Math.abs(hash) % colorPalette.length];
}

function getPrefix(name) {
  const match = name.match(/^([a-z]+)_/);
  return match ? match[1] : "other";
}

const prefixIcons = {
  add: "M12 5v14M5 12h14",
  edit: "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z",
  delete: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6",
  view: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  manage: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  export: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
  import: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12",
  other: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0 1 12 2.944a11.955 11.955 0 0 1-8.618 3.04A12.02 12.02 0 0 0 3 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
};

function PermIcon({ name }) {
  const prefix = getPrefix(name);
  const path = prefixIcons[prefix] || prefixIcons.other;
  const color = getColor(name);
  const bg = color.split(" ")[0].replace("100", "500");
  return (
    <div className={`w-8 h-8 rounded-full ${bg} flex items-center justify-center flex-shrink-0`}>
      <svg width="13" height="13" fill="none" stroke="white" strokeWidth="2.2" viewBox="0 0 24 24">
        {path.split("M").filter(Boolean).map((d, i) => (
          <path key={i} d={"M" + d} strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </svg>
    </div>
  );
}

// ─── Panel ─────────────────────────────────────────────────────────────────────
function AddPermissionPanel({ open, onClose, onSave, editPerm }) {
  const [input, setInput] = useState("");
  const [tags, setTags] = useState([]);       // pending permissions to add
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const inputRef = useRef(null);
  const isEditing = !!editPerm;

  // Sync state when panel opens/closes or editPerm changes
  useEffect(() => {
    if (open) {
      setInput(isEditing ? editPerm.name : "");
      setTags([]);
      setError("");
    }
  }, [open, editPerm]);

  // Focus input when panel opens
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 300);
  }, [open]);

  const validate = (val) => {
    if (!val.trim()) return "Permission name is required";
    if (!/^[a-z][a-z0-9_]*$/.test(val.trim())) return "Lowercase letters, numbers, underscores only (e.g. edit_patient)";
    if (!isEditing && tags.find(t => t === val.trim())) return "Already in the list";
    return "";
  };

  // Press Enter → add to tag list (only in add mode)
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (isEditing) { handleSave(); return; }
      const val = input.trim();
      const err = validate(val);
      if (err) { setError(err); return; }
      setTags(t => [...t, val]);
      setInput("");
      setError("");
    }
  };

  const removeTag = (tag) => setTags(t => t.filter(x => x !== tag));

  const handleSave = async () => {
    if (isEditing) {
      // Single edit — PUT existing permission
      const err = validate(input);
      if (err) { setError(err); return; }
      setSaving(true);
      try {
        const res = await fetch(`${API}/${editPerm._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: input.trim() }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Update failed");
        onSave([data], true);
        onClose();
      } catch (e) {
        setError(e.message);
      } finally {
        setSaving(false);
      }
      return;
    }

    // Add mode — also push current input if non-empty and valid
    let finalTags = [...tags];
    if (input.trim()) {
      const err = validate(input.trim());
      if (err) { setError(err); return; }
      finalTags.push(input.trim());
    }
    if (finalTags.length === 0) { setError("Add at least one permission"); return; }

    setSaving(true);
    try {
      // POST all permissions sequentially
      const created = [];
      for (const name of finalTags) {
        const res = await fetch(API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(`"${name}": ${data.error || "Failed"}`);
        created.push(data);
      }
      onSave(created, false);
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => { setInput(""); setTags([]); setError(""); onClose(); };
  const raw = input.trim();
  const suggested = raw.replace(/\s+/g, "_").toLowerCase();

  return (
    <>
      <div onClick={handleClose} className="fixed inset-0 z-40 transition-all duration-300"
        style={{ background: open ? "rgba(15,12,30,0.45)" : "transparent", pointerEvents: open ? "auto" : "none", backdropFilter: open ? "blur(2px)" : "none" }} />

      <div className="fixed top-0 right-0 h-full z-50 flex flex-col bg-white shadow-2xl transition-transform duration-300 ease-in-out"
        style={{ width: "440px", transform: open ? "translateX(0)" : "translateX(100%)" }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100"
          style={{ background: "linear-gradient(135deg, #6d28d9 0%, #7c3aed 100%)" }}>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              {isEditing ? "Edit Permission" : "Add Permissions"}
            </h2>
            <p className="text-violet-200 text-xs mt-0.5">
              {isEditing ? "Update the permission name" : "Type a name and press Enter to queue, then Save All"}
            </p>
          </div>
          <button onClick={handleClose} className="w-8 h-8 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition">
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Form */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">

          {/* Input */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
              Permission Name
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0 1 12 2.944a11.955 11.955 0 0 1-8.618 3.04A12.02 12.02 0 0 0 3 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </span>
              <input
                ref={inputRef}
                value={input}
                onChange={e => { setInput(e.target.value); setError(""); }}
                onKeyDown={handleKeyDown}
                placeholder={isEditing ? "e.g. edit_patient" : "e.g. edit_patient — press Enter to add"}
                className={`w-full pl-9 pr-24 py-2.5 rounded-lg border text-sm font-mono transition focus:outline-none focus:ring-2 focus:ring-violet-400 ${error ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50 focus:bg-white"}`}
              />
              {/* Enter hint badge */}
              {!isEditing && input.trim() && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[10px] font-semibold text-violet-400 bg-violet-50 border border-violet-200 px-1.5 py-0.5 rounded">
                  ↵ Enter
                </span>
              )}
            </div>
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
            {raw && suggested !== raw && (
              <button onClick={() => { setInput(suggested); setError(""); }}
                className="text-xs text-violet-600 mt-1.5 hover:underline font-medium">
                Suggest: <span className="font-mono">{suggested}</span> — click to apply
              </button>
            )}
          </div>

          {/* Tag queue (add mode only) */}
          {!isEditing && tags.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Queued ({tags.length})
                </p>
                <button onClick={() => setTags([])}
                  className="text-xs text-red-400 hover:text-red-600 hover:underline font-medium">
                  Clear all
                </button>
              </div>
              <div className="flex flex-wrap gap-2 p-3 bg-gray-50 rounded-xl border border-gray-100">
                {tags.map(tag => (
                  <span key={tag}
                    className={`inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-full text-xs font-semibold border ${getColor(tag)}`}
                    style={{ animation: "tagPop 0.2s ease" }}>
                    <PermIcon name={tag} />
                    <span className="font-mono">{tag}</span>
                    <button onClick={() => removeTag(tag)}
                      className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-black/10 transition ml-0.5">
                      <svg width="8" height="8" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <path d="M18 6L6 18M6 6l12 12" />
                      </svg>
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Preview (edit mode or when input has value) */}
          {(isEditing || input.trim()) && (
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Preview</p>
              <div className="flex items-center gap-3">
                <PermIcon name={input.trim() || editPerm?.name || ""} />
                <div>
                  <p className="text-sm font-semibold text-gray-800 font-mono">{input.trim() || editPerm?.name}</p>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border mt-1 ${getColor(input.trim() || editPerm?.name || "")}`}>
                    {(input.trim() || editPerm?.name || "").replace(/_/g, " ")}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Info */}
          <div className="flex gap-2.5 p-3.5 bg-violet-50 rounded-lg border border-violet-100">
            <svg className="text-violet-400 shrink-0 mt-0.5" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></svg>
            <p className="text-violet-600 text-xs leading-relaxed">
              {isEditing
                ? "Edit the name then click Save Changes."
                : <>Use <span className="font-mono font-semibold">action_resource</span> format. Press <span className="font-mono font-semibold">Enter</span> to queue multiple, then <span className="font-semibold">Save All</span> to create them at once.</>
              }
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <button onClick={handleClose}
            className="flex-1 py-2.5 rounded-lg border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition">
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving}
            className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-white transition flex items-center justify-center gap-2 disabled:opacity-60"
            style={{ background: "linear-gradient(135deg, #6d28d9, #7c3aed)" }}>
            {saving
              ? <svg className="animate-spin" width="15" height="15" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="white" strokeOpacity=".3" strokeWidth="4" /><path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="4" strokeLinecap="round" /></svg>
              : <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg>}
            {saving
              ? (isEditing ? "Saving..." : "Creating...")
              : (isEditing ? "Save Changes" : `Save All${tags.length > 0 ? ` (${tags.length + (input.trim() ? 1 : 0)})` : ""}`)}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes tagPop { from { transform: scale(0.8); opacity: 0; } to { transform: scale(1); opacity: 1; } }
      `}</style>
    </>
  );
}

// ─── Main ──────────────────────────────────────────────────────────────────────
function Permissions() {
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [editPerm, setEditPerm] = useState(null);

  // Fetch from API on mount
  useEffect(() => {
    fetch(API)
      .then(r => r.json())
      .then(data => setPermissions(Array.isArray(data) ? data : []))
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  const filtered = permissions.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const prefixes = [...new Set(permissions.map(p => getPrefix(p.name)))];

  // onSave receives array of created/updated permissions
  const handleSave = (perms, isEdit) => {
    if (isEdit) {
      setPermissions(prev => prev.map(p => p._id === perms[0]._id ? perms[0] : p));
    } else {
      setPermissions(prev => [...perms, ...prev]);
    }
    setEditPerm(null);
  };

  const handleEdit = (perm) => { setEditPerm(perm); setPanelOpen(true); };

  const handleDelete = async (id) => {
    try {
      await fetch(`${API}/${id}`, { method: "DELETE" });
      setPermissions(p => p.filter(x => x._id !== id));
    } catch { }
    setDeleteId(null);
  };

  const handleClose = () => { setPanelOpen(false); setEditPerm(null); };

  return (
    <div className="min-h-screen bg-gray-50" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        .row-enter { animation: fadeIn 0.3s ease; }
        .spin { animation: spin 0.8s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #6d28d9, #7c3aed)" }}>
            <svg width="16" height="16" fill="none" stroke="white" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0 1 12 2.944a11.955 11.955 0 0 1-8.618 3.04A12.02 12.02 0 0 0 3 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
          </div>
          <span className="font-bold text-gray-800 text-base">Permission Management</span>
        </div>
        <div className="text-xs text-gray-400">{permissions.length} total permissions</div>
      </div>

      <div className="px-8 py-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Permissions</h1>
            <p className="text-sm text-gray-500 mt-0.5">Define granular access keys for your application</p>
          </div>
          <button onClick={() => { setEditPerm(null); setPanelOpen(true); }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5"
            style={{ background: "linear-gradient(135deg, #6d28d9, #7c3aed)" }}>
            <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg>
            Add Permission
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: "Total Permissions", value: permissions.length, icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0 1 12 2.944a11.955 11.955 0 0 1-8.618 3.04A12.02 12.02 0 0 0 3 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z", color: "text-violet-600 bg-violet-50" },
            { label: "Action Groups", value: prefixes.length, icon: "M4 6h16M4 10h16M4 14h16M4 18h16", color: "text-sky-600 bg-sky-50" },
            { label: "This Month", value: permissions.filter(p => new Date(p.createdAt).getMonth() === new Date().getMonth()).length, icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2z", color: "text-emerald-600 bg-emerald-50" },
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
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search permissions..."
            className="flex-1 text-sm text-gray-700 placeholder-gray-400 focus:outline-none" />
          {search && <button onClick={() => setSearch("")} className="text-gray-400 hover:text-gray-600 text-xs">✕</button>}
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100" style={{ background: "#fafafa" }}>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Permission</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Key</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Group</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Created</th>
                <th className="px-5 py-3.5"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-16">
                    <div className="flex flex-col items-center gap-3">
                      <svg className="spin" width="24" height="24" fill="none" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10" stroke="#e5e7eb" strokeWidth="4" />
                        <path d="M12 2a10 10 0 0 1 10 10" stroke="#7c3aed" strokeWidth="4" strokeLinecap="round" />
                      </svg>
                      <p className="text-gray-400 text-sm">Loading permissions...</p>
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-16 text-gray-400 text-sm">
                    <div className="flex flex-col items-center gap-2">
                      <svg width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" className="text-gray-300">
                        <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0 1 12 2.944a11.955 11.955 0 0 1-8.618 3.04A12.02 12.02 0 0 0 3 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                      No permissions found
                    </div>
                  </td>
                </tr>
              ) : filtered.map((perm, i) => {
                const prefix = getPrefix(perm.name);
                return (
                  <tr key={perm._id}
                    className={`border-b border-gray-50 hover:bg-violet-50/30 transition-colors row-enter ${deleteId === perm._id ? "bg-red-50" : ""}`}
                    style={{ animationDelay: `${i * 35}ms` }}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <PermIcon name={perm.name} />
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${getColor(perm.name)}`}>
                          {perm.name.replace(/_/g, " ")}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <code className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-md font-mono">{perm.name}</code>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-gray-100 text-gray-500 capitalize">{prefix}</span>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-gray-500">{formatDate(perm.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      {deleteId === perm._id ? (
                        <div className="flex items-center gap-2">
                          <button onClick={() => handleDelete(perm._id)} className="text-xs text-red-600 font-semibold hover:underline">Confirm</button>
                          <button onClick={() => setDeleteId(null)} className="text-xs text-gray-400 hover:underline">Cancel</button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1">
                          <button onClick={() => handleEdit(perm)} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-violet-50 hover:text-violet-600 transition">
                            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                          </button>
                          <button onClick={() => setDeleteId(perm._id)} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition">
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
          <p className="text-xs text-gray-400 mt-3 text-right">Showing {filtered.length} of {permissions.length} permissions</p>
        )}
      </div>

      <AddPermissionPanel open={panelOpen} onClose={handleClose} onSave={handleSave} editPerm={editPerm} />
    </div>
  );
}

export default Permissions;