import { LayoutDashboard, Warehouse, Bell, BarChart3, Settings, Leaf } from "lucide-react";

const menuItems = [
  { icon: LayoutDashboard, label: "Tableau de bord", active: true },
  { icon: Warehouse, label: "Stockage", active: false },
  { icon: Bell, label: "Alertes", active: false },
  { icon: BarChart3, label: "Analytique", active: false },
  { icon: Settings, label: "Paramètres", active: false },
];

const AppSidebar = () => {
  return (
    <aside className="hidden lg:flex flex-col w-56 min-h-screen bg-sidebar text-sidebar-foreground">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-6">
        <div className="w-9 h-9 rounded-lg bg-sidebar-active flex items-center justify-center">
          <Leaf className="w-5 h-5 text-primary-foreground" />
        </div>
        <span className="text-lg font-bold tracking-tight">AgriCold</span>
      </div>

      {/* Profile */}
      <div className="mx-4 mb-6 p-3 rounded-lg bg-sidebar-hover">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-sidebar-active flex items-center justify-center text-sm font-bold text-primary-foreground">
            MO
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">Moussa Oulita</p>
            <p className="text-xs opacity-60 truncate">Consultant le Terre</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.label}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              item.active
                ? "bg-sidebar-active text-primary-foreground"
                : "text-sidebar-foreground/70 hover:bg-sidebar-hover hover:text-sidebar-foreground"
            }`}
          >
            <item.icon className="w-4.5 h-4.5 shrink-0" />
            {item.label}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 text-xs opacity-40">
        © 2026 AgriCold
      </div>
    </aside>
  );
};

export default AppSidebar;
