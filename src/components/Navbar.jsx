import { useState } from "react";
import { useDispatch } from "react-redux";
import { useLocation } from "react-router-dom";
import { logout } from "../features/auth/authSlice";

const pageMeta = {
  "/dashboard": { title: "Dashboard", sub: "Welcome back, here's what's happening", icon: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" },
  "/users": { title: "Users", sub: "Manage user accounts and access", icon: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" },
  "/roles": { title: "Roles", sub: "Configure roles and permissions", icon: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" },
  "/permissions": { title: "Permissions", sub: "Define granular access keys", icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0 1 12 2.944a11.955 11.955 0 0 1-8.618 3.04A12.02 12.02 0 0 0 3 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" },
};

function Navbar() {
  const dispatch = useDispatch();
  const location = useLocation();
  const [showConfirm, setShowConfirm] = useState(false);
  const [showNotif, setShowNotif] = useState(false);

  const meta = pageMeta[location.pathname] || { title: "Hospital Management", sub: "Admin Panel", icon: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" };

  const notifications = [
    { text: "New user vikas registered", time: "2 min ago", unread: true },
    { text: "Role 'moderator' was created", time: "1 hr ago", unread: true },
    { text: "Permission edit_patient added", time: "3 hr ago", unread: false },
  ];
  const unreadCount = notifications.filter(n => n.unread).length;

  return (
    <>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');`}</style>

      <div
        className="bg-white border-b border-gray-100 px-6 flex items-center justify-between h-20 sticky top-0 z-30"
        style={{ fontFamily: "'DM Sans', sans-serif", boxShadow: "0 1px 20px rgba(0,0,0,0.06)" }}
      >
        {/* Left — Page title */}
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: "linear-gradient(135deg, #6d28d9, #7c3aed)" }}
          >
            <svg width="15" height="15" fill="none" stroke="white" strokeWidth="2.2" viewBox="0 0 24 24">
              <path d={meta.icon} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div>
            <h1 className="text-gray-900 font-bold text-base leading-tight">{meta.title}</h1>
            <p className="text-gray-400 text-xs leading-tight hidden sm:block">{meta.sub}</p>
          </div>
        </div>

        {/* Right — Actions */}
        <div className="flex items-center gap-2">

          {/* Search bar */}
          <div className="hidden md:flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 w-52 hover:border-violet-300 transition-colors group">
            <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="text-gray-400 group-hover:text-violet-500 transition-colors">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <input
              placeholder="Quick search..."
              className="bg-transparent text-xs text-gray-600 placeholder-gray-400 focus:outline-none w-full"
            />
            <kbd className="text-gray-300 text-xs font-mono hidden lg:block">⌘K</kbd>
          </div>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotif(v => !v)}
              className="relative w-9 h-9 rounded-xl flex items-center justify-center text-gray-500 hover:bg-violet-50 hover:text-violet-600 transition-all duration-200"
            >
              <svg width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white" />
              )}
            </button>

            {/* Notif dropdown */}
            {showNotif && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowNotif(false)} />
                <div className="absolute right-0 top-11 w-72 bg-white rounded-2xl border border-gray-100 shadow-xl z-50 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
                    <span className="text-sm font-bold text-gray-800">Notifications</span>
                    <span className="text-xs font-semibold text-violet-600 bg-violet-50 px-2 py-0.5 rounded-full">{unreadCount} new</span>
                  </div>
                  {notifications.map((n, i) => (
                    <div key={i} className={`flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition cursor-pointer border-b border-gray-50 last:border-0 ${n.unread ? "bg-violet-50/40" : ""}`}>
                      <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${n.unread ? "bg-violet-500" : "bg-gray-200"}`} />
                      <div>
                        <p className="text-xs font-semibold text-gray-700">{n.text}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{n.time}</p>
                      </div>
                    </div>
                  ))}
                  <div className="px-4 py-2.5 text-center">
                    <button className="text-xs text-violet-600 font-semibold hover:underline">Mark all as read</button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Divider */}
          <div className="w-px h-6 bg-gray-200 mx-1" />

          {/* User avatar + logout trigger */}
          <div className="flex items-center gap-2.5">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-bold text-gray-800 leading-tight">Vikas</p>
              <p className="text-xs text-gray-400 leading-tight">Administrator</p>
            </div>
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 cursor-pointer"
              style={{ background: "linear-gradient(135deg, #6d28d9, #a855f7)" }}
            >
              VI
            </div>
          </div>

          {/* Logout button */}
          <button
            onClick={() => setShowConfirm(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-all duration-200 ml-1"
          >
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
            </svg>
            <span className="hidden sm:block">Logout</span>
          </button>
        </div>
      </div>

      {/* Logout confirm modal */}
      {showConfirm && (
        <>
          <div
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{ background: "rgba(15,12,30,0.5)", backdropFilter: "blur(4px)" }}
          >
            <div className="bg-white rounded-2xl shadow-2xl w-80 overflow-hidden" style={{ fontFamily: "'DM Sans', sans-serif" }}>
              {/* Modal header */}
              <div className="px-6 pt-6 pb-4 text-center">
                <div className="w-14 h-14 rounded-full bg-rose-50 border-4 border-rose-100 flex items-center justify-center mx-auto mb-4">
                  <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="text-rose-500">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                  </svg>
                </div>
                <h3 className="text-gray-900 font-extrabold text-lg">Sign out?</h3>
                <p className="text-gray-400 text-sm mt-1">You'll be redirected to the login page. Any unsaved changes will be lost.</p>
              </div>

              {/* Actions */}
              <div className="px-6 pb-6 flex gap-3">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={() => { dispatch(logout()); setShowConfirm(false); }}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition flex items-center justify-center gap-2"
                  style={{ background: "linear-gradient(135deg, #e11d48, #f43f5e)" }}
                >
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                  </svg>
                  Yes, Sign out
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}

export default Navbar;