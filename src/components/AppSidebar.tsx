import { LayoutDashboard, Warehouse, Bell, BarChart3, Settings } from "lucide-react";
import { NavLink } from "react-router-dom";

const menuItems = [
  { icon: LayoutDashboard, label: "Tableau",    to: "/dashboard" },
  { icon: Warehouse,       label: "Capteurs",   to: "/stockage" },
  { icon: Bell,            label: "Alertes",    to: "/alertes" },
  { icon: BarChart3,       label: "Historique", to: "/analytics" },
  { icon: Settings,        label: "Params",     to: "/settings" },
];

const AppSidebar = () => {
  return (
    <>
      {/* ── SIDEBAR DESKTOP ── */}
      <aside className="hidden lg:flex flex-col w-56 min-h-screen bg-sidebar text-sidebar-foreground flex-shrink-0">
        <div className="flex items-center gap-3 px-5 py-5">
          <img src="/logo-bioenerflow.jpeg" alt="BioEnerflow"
            style={{ height:"48px", width:"auto", borderRadius:"8px", objectFit:"contain" }} />
        </div>
        <nav className="flex-1 px-3 space-y-1">
          {menuItems.map((item) => (
            <NavLink key={item.to} to={item.to} end>
              {({ isActive }) => (
                <div className={`relative w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                  isActive
                    ? "bg-sidebar-active text-primary-foreground"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-hover hover:text-sidebar-foreground"
                }`}>
                  {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary-foreground rounded-r" />}
                  <item.icon className={`w-5 h-5 shrink-0 ${isActive ? "text-primary-foreground" : ""}`} />
                  <span className="truncate text-sm font-medium">{item.label}</span>
                </div>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="px-5 py-4 text-xs opacity-40">© 2026 BioEnerflow</div>
      </aside>

      {/* ── BOTTOM NAV MOBILE ── */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 border-t-0"
        style={{ paddingBottom:"env(safe-area-inset-bottom)", background:"hsl(145,63%,32%)", boxShadow:"0 -4px 20px rgba(0,0,0,0.2)" }}>
        <div className="flex items-center justify-around" style={{ height:"64px" }}>
          {menuItems.map((item) => (
            <NavLink key={item.to} to={item.to} end className="flex-1">
              {({ isActive }) => (
                <div className="flex flex-col items-center justify-center gap-1 h-full">
                  <div style={{
                    background: isActive ? "rgba(255,255,255,0.2)" : "transparent",
                    borderRadius: "12px",
                    padding: "6px 18px",
                    transition: "all 0.2s"
                  }}>
                    <item.icon style={{
                      width:"22px", height:"22px",
                      color: isActive ? "#fff" : "rgba(255,255,255,0.6)",
                      transition: "color 0.2s"
                    }} />
                  </div>
                  <span style={{
                    fontSize:"10px",
                    fontWeight: isActive ? 800 : 600,
                    color: isActive ? "#fff" : "rgba(255,255,255,0.6)",
                    transition: "color 0.2s"
                  }}>
                    {item.label}
                  </span>
                </div>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
};

export default AppSidebar;
