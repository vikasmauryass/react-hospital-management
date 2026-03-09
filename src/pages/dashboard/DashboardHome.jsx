import { useEffect, useState } from "react";

// Mock data matching your DB
const STATS = {
  users: 24,
  roles: 5,
  permissions: 18,
  activeUsers: 19,
  newThisMonth: 6,
  adminCount: 3,
};

const RECENT_USERS = [
  { name: "vikas", email: "ph@email.com", role: "admin", joined: "2026-03-04" },
  { name: "sneha", email: "sneha@email.com", role: "moderator", joined: "2026-03-05" },
  { name: "rahul", email: "rahul@email.com", role: "user", joined: "2026-03-06" },
  { name: "priya", email: "priya@email.com", role: "user", joined: "2026-03-07" },
];

const RECENT_ACTIVITY = [
  { action: "New user registered", detail: "vikas joined as admin", time: "2 min ago", type: "user" },
  { action: "Role created", detail: "moderator role added", time: "1 hr ago", type: "role" },
  { action: "Permission added", detail: "edit_patient created", time: "3 hr ago", type: "permission" },
  { action: "User updated", detail: "sneha's role changed", time: "5 hr ago", type: "user" },
  { action: "Permission added", detail: "view_report created", time: "Yesterday", type: "permission" },
];

const roleColors = {
  admin: "bg-amber-100 text-amber-700 border-amber-200",
  moderator: "bg-violet-100 text-violet-700 border-violet-200",
  user: "bg-sky-100 text-sky-700 border-sky-200",
};

function Avatar({ name, size = "w-8 h-8" }) {
  const colors = ["bg-violet-500", "bg-sky-500", "bg-emerald-500", "bg-amber-500", "bg-rose-500"];
  const color = colors[name.charCodeAt(0) % colors.length];
  const initials = name.slice(0, 2).toUpperCase();
  return (
    <div className={`${size} ${color} rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
      {initials}
    </div>
  );
}

function ActivityIcon({ type }) {
  const configs = {
    user: { bg: "bg-sky-100", color: "text-sky-600", path: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" },
    role: { bg: "bg-amber-100", color: "text-amber-600", path: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" },
    permission: { bg: "bg-emerald-100", color: "text-emerald-600", path: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0 1 12 2.944a11.955 11.955 0 0 1-8.618 3.04A12.02 12.02 0 0 0 3 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" },
  };
  const c = configs[type] || configs.user;
  return (
    <div className={`w-8 h-8 rounded-full ${c.bg} flex items-center justify-center flex-shrink-0`}>
      <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className={c.color}>
        <path d={c.path} />
      </svg>
    </div>
  );
}

function CountUp({ target, duration = 1200 }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return <span>{count}</span>;
}

function DashboardHome() {
  const [greeting] = useState(() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  });

  const cards = [
    {
      label: "Total Users",
      value: STATS.users,
      sub: `${STATS.newThisMonth} added this month`,
      icon: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
      gradient: "from-violet-500 to-purple-600",
      light: "bg-violet-50 text-violet-600",
      trend: "+14%",
      trendUp: true,
    },
    {
      label: "Total Roles",
      value: STATS.roles,
      sub: `${STATS.adminCount} admin roles`,
      icon: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
      gradient: "from-amber-400 to-orange-500",
      light: "bg-amber-50 text-amber-600",
      trend: "+2",
      trendUp: true,
    },
    {
      label: "Total Permissions",
      value: STATS.permissions,
      sub: "Across all roles",
      icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0 1 12 2.944a11.955 11.955 0 0 1-8.618 3.04A12.02 12.02 0 0 0 3 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
      gradient: "from-emerald-400 to-teal-500",
      light: "bg-emerald-50 text-emerald-600",
      trend: "+5",
      trendUp: true,
    },
    {
      label: "Active Users",
      value: STATS.activeUsers,
      sub: `${Math.round((STATS.activeUsers / STATS.users) * 100)}% of total users`,
      icon: "M22 12h-4l-3 9L9 3l-3 9H2",
      gradient: "from-sky-400 to-blue-500",
      light: "bg-sky-50 text-sky-600",
      trend: "79%",
      trendUp: true,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        @keyframes shimmer { 0%,100% { opacity:.6; } 50% { opacity:1; } }
        .card-enter { animation: fadeUp 0.5s ease both; }
        .pulse-dot { animation: shimmer 2s ease-in-out infinite; }
      `}</style>

      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #6d28d9, #7c3aed)" }}>
            <svg width="16" height="16" fill="none" stroke="white" strokeWidth="2.5" viewBox="0 0 24 24">
              <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
          </div>
          <span className="font-bold text-gray-800 text-base">Admin Dashboard</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full font-semibold">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full pulse-dot inline-block"></span>
            All systems online
          </div>
          <div className="text-xs text-gray-400">{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })}</div>
        </div>
      </div>

      <div className="px-8 py-6 max-w-6xl mx-auto">

        {/* Hero greeting */}
        <div className="relative rounded-2xl overflow-hidden mb-8 card-enter" style={{ animationDelay: "0ms", background: "linear-gradient(135deg, #6d28d9 0%, #7c3aed 60%, #a855f7 100%)" }}>
          {/* Decorative circles */}
          <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full opacity-10" style={{ background: "white" }}></div>
          <div className="absolute -bottom-8 -left-8 w-36 h-36 rounded-full opacity-10" style={{ background: "white" }}></div>
          <div className="absolute top-4 right-32 w-16 h-16 rounded-full opacity-10" style={{ background: "white" }}></div>

          <div className="relative px-8 py-8 flex items-center justify-between">
            <div>
              <p className="text-violet-200 text-sm font-medium mb-1">{greeting} 👋</p>
              <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2">Welcome back, Vikas</h1>
              <p className="text-violet-200 text-sm max-w-md">You have <span className="text-white font-bold">{STATS.newThisMonth} new users</span> this month and <span className="text-white font-bold">{STATS.permissions} permissions</span> configured across your system.</p>
              <div className="flex items-center gap-3 mt-4">
                <button className="px-4 py-2 bg-white text-violet-700 text-sm font-bold rounded-xl hover:bg-violet-50 transition shadow">
                  View Users
                </button>
                <button className="px-4 py-2 bg-white/20 text-white text-sm font-semibold rounded-xl hover:bg-white/30 transition border border-white/30">
                  Manage Roles
                </button>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-3">
              <div className="bg-white/10 border border-white/20 rounded-2xl p-5 text-center backdrop-blur-sm">
                <div className="text-4xl font-extrabold text-white"><CountUp target={STATS.users} /></div>
                <div className="text-violet-200 text-xs font-medium mt-1">Total Users</div>
              </div>
              <div className="bg-white/10 border border-white/20 rounded-2xl p-5 text-center backdrop-blur-sm">
                <div className="text-4xl font-extrabold text-white"><CountUp target={STATS.permissions} /></div>
                <div className="text-violet-200 text-xs font-medium mt-1">Permissions</div>
              </div>
            </div>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {cards.map((card, i) => (
            <div key={card.label} className="bg-white rounded-2xl border border-gray-100 overflow-hidden card-enter hover:shadow-lg transition-shadow duration-300"
              style={{ animationDelay: `${100 + i * 80}ms` }}>
              <div className={`h-1.5 w-full bg-gradient-to-r ${card.gradient}`}></div>
              <div className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.light}`}>
                    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d={card.icon} />
                    </svg>
                  </div>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${card.trendUp ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-500"}`}>
                    {card.trendUp ? "↑" : "↓"} {card.trend}
                  </span>
                </div>
                <div className="text-3xl font-extrabold text-gray-900 mb-1">
                  <CountUp target={card.value} duration={1000 + i * 150} />
                </div>
                <div className="text-sm font-semibold text-gray-700">{card.label}</div>
                <div className="text-xs text-gray-400 mt-0.5">{card.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom two panels */}
        <div className="grid grid-cols-5 gap-6">

          {/* Recent Users — wider */}
          <div className="col-span-3 bg-white rounded-2xl border border-gray-100 overflow-hidden card-enter" style={{ animationDelay: "420ms" }}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
              <div>
                <h2 className="text-sm font-bold text-gray-800">Recent Users</h2>
                <p className="text-xs text-gray-400">Latest accounts created</p>
              </div>
              <button className="text-xs text-violet-600 font-semibold hover:underline">View all</button>
            </div>
            <div className="divide-y divide-gray-50">
              {RECENT_USERS.map((user, i) => (
                <div key={i} className="flex items-center justify-between px-6 py-3.5 hover:bg-gray-50/60 transition">
                  <div className="flex items-center gap-3">
                    <Avatar name={user.name} />
                    <div>
                      <p className="text-sm font-semibold text-gray-800 capitalize">{user.name}</p>
                      <p className="text-xs text-gray-400">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${roleColors[user.role] || "bg-gray-100 text-gray-500 border-gray-200"}`}>
                      {user.role}
                    </span>
                    <span className="text-xs text-gray-400">{new Date(user.joined).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Activity feed — narrower */}
          <div className="col-span-2 bg-white rounded-2xl border border-gray-100 overflow-hidden card-enter" style={{ animationDelay: "500ms" }}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
              <div>
                <h2 className="text-sm font-bold text-gray-800">Recent Activity</h2>
                <p className="text-xs text-gray-400">System event log</p>
              </div>
              <div className="w-2 h-2 bg-emerald-400 rounded-full pulse-dot"></div>
            </div>
            <div className="divide-y divide-gray-50">
              {RECENT_ACTIVITY.map((item, i) => (
                <div key={i} className="flex items-start gap-3 px-6 py-3.5 hover:bg-gray-50/60 transition">
                  <ActivityIcon type={item.type} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-800 truncate">{item.action}</p>
                    <p className="text-xs text-gray-400 truncate">{item.detail}</p>
                  </div>
                  <span className="text-xs text-gray-300 whitespace-nowrap">{item.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick access */}
        <div className="mt-6 grid grid-cols-3 gap-4 card-enter" style={{ animationDelay: "580ms" }}>
          {[
            { label: "Manage Users", desc: "Add, edit or remove users", icon: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", gradient: "from-violet-500 to-purple-600" },
            { label: "Manage Roles", desc: "Configure role permissions", icon: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z", gradient: "from-amber-400 to-orange-500" },
            { label: "Manage Permissions", desc: "Define granular access keys", icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0 1 12 2.944a11.955 11.955 0 0 1-8.618 3.04A12.02 12.02 0 0 0 3 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z", gradient: "from-emerald-400 to-teal-500" },
          ].map((item, i) => (
            <button key={i} className="group bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 text-left w-full">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.gradient} flex items-center justify-center flex-shrink-0 shadow-md group-hover:scale-105 transition-transform`}>
                <svg width="20" height="20" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24"><path d={item.icon} /></svg>
              </div>
              <div>
                <p className="text-sm font-bold text-gray-800">{item.label}</p>
                <p className="text-xs text-gray-400">{item.desc}</p>
              </div>
              <svg className="ml-auto text-gray-300 group-hover:text-violet-500 group-hover:translate-x-1 transition-all" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6" /></svg>
            </button>
          ))}
        </div>

      </div>
    </div>
  );
}

export default DashboardHome;
