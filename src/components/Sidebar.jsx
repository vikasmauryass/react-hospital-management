import { Link, useLocation } from "react-router-dom";

const navGroups = [
  {
    label: "Main Menu",
    items: [
      {
        to: "/dashboard",
        label: "Dashboard",
        icon: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
      },
    ],
  },
  {
    label: "Hospital",
    items: [
      {
        to: "/pharmacy",
        label: "Pharmacy",
        icon: "M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2v-4M9 21H5a2 2 0 0 1-2-2v-4m0 0h18",
        badge: "New",
      },
      {
        to: "/supplier",
        label: "Supplier",
        icon: "M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2v-4M9 21H5a2 2 0 0 1-2-2v-4m0 0h18",
        badge: "New",
      },
      {
        to: "/doctor",
        label: "Doctor",
        icon: "M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2v-4M9 21H5a2 2 0 0 1-2-2v-4m0 0h18",
        badge: "New",
      },
    ],
  },
  {
    label: "Access Control",
    items: [
      {
        to: "/users",
        label: "Users",
        icon: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
      },
      {
        to: "/roles",
        label: "Roles",
        icon: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
      },
      {
        to: "/permissions",
        label: "Permissions",
        icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0 1 12 2.944a11.955 11.955 0 0 1-8.618 3.04A12.02 12.02 0 0 0 3 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
      },
    ],
  },

];

function NavItem({ item, isActive }) {
  return (
    <Link
      to={item.to}
      className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative"
      style={{
        background: isActive
          ? "linear-gradient(135deg, rgba(124,58,237,0.9), rgba(139,92,246,0.7))"
          : "transparent",
        boxShadow: isActive ? "0 4px 15px rgba(124,58,237,0.3)" : "none",
      }}
      onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = "rgba(255,255,255,0.07)"; }}
      onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = "transparent"; }}
    >
      {isActive && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full"
          style={{ background: "#a855f7", boxShadow: "0 0 8px #a855f7" }} />
      )}

      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-200 ${isActive ? "bg-white/20" : "bg-white/5 group-hover:bg-white/10"}`}>
        <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"
          className={isActive ? "text-white" : "text-purple-300 group-hover:text-white transition-colors"}>
          <path d={item.icon} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      <span className={`text-sm font-semibold transition-colors flex-1 ${isActive ? "text-white" : "text-purple-200 group-hover:text-white"}`}>
        {item.label}
      </span>

      {item.badge && !isActive && (
        <span className="text-xs font-bold px-1.5 py-0.5 rounded-full bg-violet-500/30 text-violet-200 border border-violet-400/30">
          {item.badge}
        </span>
      )}

      {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-purple-300" />}
    </Link>
  );
}

function Sidebar() {
  const location = useLocation();

  return (
    <div
      className="w-64 flex flex-col h-screen sticky top-0 flex-shrink-0"
      style={{
        background: "linear-gradient(180deg, #1e1038 0%, #2d1b69 50%, #1e1038 100%)",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');`}</style>

      {/* Logo */}
      <div className="px-5 py-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg"
            style={{ background: "linear-gradient(135deg, #7c3aed, #a855f7)" }}>
            <svg width="18" height="18" fill="none" stroke="white" strokeWidth="2.5" viewBox="0 0 24 24">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          </div>
          <div>
            <h2 className="text-white font-extrabold text-base leading-tight tracking-tight">HMS Admin</h2>
            <p className="text-purple-300 text-xs font-medium">Hospital Management</p>
          </div>
        </div>
      </div>

      {/* Nav groups */}
      <div className="flex-1 overflow-y-auto py-4 space-y-5 px-3">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="text-purple-400 text-xs font-semibold uppercase tracking-widest mb-2 px-3">
              {group.label}
            </p>
            <div className="flex flex-col gap-1">
              {group.items.map((item) => {
                const isActive =
                  location.pathname === item.to ||
                  location.pathname.startsWith(item.to + "/");
                return <NavItem key={item.to} item={item} isActive={isActive} />;
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mx-5 border-t border-white/10" />

      {/* User card */}
      <div className="px-4 py-5">
        <div
          className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200"
          style={{ background: "rgba(255,255,255,0.06)" }}
          onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.1)"}
          onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.06)"}
        >
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
            style={{ background: "linear-gradient(135deg, #7c3aed, #a855f7)" }}>
            VI
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-xs font-bold truncate">Vikas</p>
            <p className="text-purple-400 text-xs truncate">ph@email.com</p>
          </div>
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="text-purple-400 flex-shrink-0">
            <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v1" />
          </svg>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;