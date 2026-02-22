import { Sun, Plus, Menu } from "lucide-react";

interface DashboardHeaderProps {
  onToggleSidebar?: () => void;
}

const DashboardHeader = ({ onToggleSidebar }: DashboardHeaderProps) => {
  return (
    <header className="flex items-center justify-between px-6 py-4 bg-card border-b border-border">
      <div className="flex items-center gap-3">
        <button onClick={onToggleSidebar} className="lg:hidden p-2 rounded-lg hover:bg-muted">
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-foreground">Ferme Diallo</h1>
          <p className="text-xs text-muted-foreground">Toussart 2012 2V22</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-card text-foreground text-sm font-medium hover:bg-muted transition-colors">
          <Sun className="w-4 h-4 text-accent" />
          Énergie Solaire
        </button>
        <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Ajouter Chambre Froide</span>
          <span className="sm:hidden">Ajouter</span>
        </button>
      </div>
    </header>
  );
};

export default DashboardHeader;
