import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { logout, getUser } from "../utils/auth";
import {
  LayoutDashboard, Users, Calendar, UserCog,
  BrainCircuit, LogOut, Menu, X, Bell, Activity,
  ChevronRight, Stethoscope, FileText
} from "lucide-react";
import { useState } from "react";

const navItems = [
  { to: "/app",                 label: "Dashboard",       icon: LayoutDashboard, exact: true },
  { to: "/app/symptom-checker", label: "Symptom Checker", icon: Stethoscope },
  { to: "/app/patients",        label: "Patients",        icon: Users,           roles: ["admin","doctor"] },
  { to: "/app/appointments",    label: "Appointments",    icon: Calendar },
  { to: "/app/doctors",         label: "Doctors",         icon: UserCog,         roles: ["admin"] },
  { to: "/app/records",         label: "Medical Records", icon: FileText },
  { to: "/app/ai-assistant",    label: "AI Assistant",    icon: BrainCircuit },
];

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const user = getUser();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate("/"); };
  const visibleItems = navItems.filter(item => !item.roles || item.roles.includes(user?.role));

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }} className="flex h-screen overflow-hidden bg-[#0a0f1e]">
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Syne:wght@600;700;800&display=swap" rel="stylesheet" />
      <style>{`
        .nav-active { background: linear-gradient(135deg,rgba(99,102,241,.25),rgba(139,92,246,.15)); border-left: 2px solid #818cf8; color: #c7d2fe; }
        .nav-idle   { border-left: 2px solid transparent; color: #64748b; }
        .nav-idle:hover { background: rgba(99,102,241,.08); color: #94a3b8; }
        .glass { background: rgba(255,255,255,.03); backdrop-filter: blur(20px); border: 1px solid rgba(255,255,255,.07); }
        .glow  { box-shadow: 0 0 8px 2px rgba(129,140,248,.6); }
        @keyframes slide-in { from { opacity:0; transform:translateX(-6px); } to { opacity:1; transform:translateX(0); } }
        .slide-in { animation: slide-in .2s ease forwards; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: rgba(99,102,241,.3); border-radius: 4px; }
      `}</style>

      {/* ── Sidebar ── */}
      <aside className={`${sidebarOpen ? "w-64" : "w-[68px]"} glass flex flex-col transition-all duration-300 shrink-0 z-20`}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-white/5">
          <div className="relative w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
            <BrainCircuit size={18} className="text-white" />
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-[#0a0f1e] glow" />
          </div>
          {sidebarOpen && (
            <div className="slide-in">
              <p style={{ fontFamily: "'Syne',sans-serif" }} className="text-white font-bold text-sm tracking-wide leading-none">MediSync</p>
              <p className="text-[10px] text-indigo-400 font-medium mt-0.5 tracking-widest uppercase">AI Platform</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-2 space-y-0.5 overflow-y-auto">
          {visibleItems.map(({ to, label, icon: Icon, exact }) => (
            <NavLink key={to} to={to} end={exact}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-r-xl text-sm transition-all duration-200 ${isActive ? "nav-active" : "nav-idle"}`
              }>
              {({ isActive }) => (<>
                <Icon size={17} className={`shrink-0 ${isActive ? "text-indigo-300" : ""}`} />
                {sidebarOpen && <span className="slide-in flex-1 font-medium">{label}</span>}
                {sidebarOpen && isActive && <ChevronRight size={14} className="text-indigo-400" />}
              </>)}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div className="p-3 border-t border-white/5">
          {sidebarOpen ? (
            <div className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-white/5 transition-colors">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold text-sm shrink-0"
                style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
                {user?.email?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-slate-300 truncate">{user?.email}</p>
                <p className="text-[10px] text-indigo-400 capitalize font-medium">{user?.role}</p>
              </div>
            </div>
          ) : (
            <div className="w-8 h-8 mx-auto rounded-full flex items-center justify-center text-white font-semibold text-sm"
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
              {user?.email?.[0]?.toUpperCase()}
            </div>
          )}
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 mt-1 text-sm text-red-400 hover:bg-red-500/10 rounded-xl transition-colors">
            <LogOut size={15} className="shrink-0" />
            {sidebarOpen && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-14 glass border-b border-white/5 flex items-center px-5 gap-4 shrink-0">
          <button onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg hover:bg-white/8 text-slate-400 hover:text-white transition-colors">
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="flex items-center gap-2 flex-1">
            <Activity size={14} className="text-indigo-400" />
            <span className="text-xs text-slate-500 font-medium">All systems operational</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <button className="p-1.5 rounded-lg hover:bg-white/8 text-slate-400 hover:text-white transition-colors relative">
            <Bell size={18} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-indigo-500 rounded-full glow" />
          </button>
        </header>
        <main className="flex-1 overflow-y-auto p-6"
          style={{ background: "radial-gradient(ellipse at 20% 20%,rgba(99,102,241,.06) 0%,transparent 60%),radial-gradient(ellipse at 80% 80%,rgba(139,92,246,.04) 0%,transparent 60%),#0a0f1e" }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}