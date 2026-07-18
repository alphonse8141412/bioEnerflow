import { Sun, Brain, LogIn } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface DashboardHeaderProps {
  onToggleSidebar?: () => void;
}

const DashboardHeader = ({ onToggleSidebar }: DashboardHeaderProps) => {
  const navigate = useNavigate();
  return (
    <header className="flex items-center justify-between px-3 lg:px-6 py-2 lg:py-4 bg-card border-b border-border">

      {/* Logo gauche — grand et bien visible */}
      <img
        src="/logo-bioenerflow.jpeg"
        alt="BioEnerflow"
        style={{ height:"48px", width:"auto", maxWidth:"140px", borderRadius:"10px", objectFit:"contain" }}
      />

      {/* Boutons droite */}
      <div className="flex items-center gap-1.5">

        {/* Energie Solaire — desktop seulement */}
        <button className="hidden lg:flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-card text-foreground text-sm font-medium hover:bg-muted transition-colors">
          <Sun className="w-4 h-4 text-accent" />
          <span>Énergie Solaire</span>
        </button>

        {/* BioPredict — icone seule sur mobile */}
        <button className="flex items-center justify-center gap-1.5 px-2 lg:px-4 py-2 rounded-lg border border-primary bg-primary/10 text-primary font-bold hover:bg-primary/20 transition-colors">
          <Brain className="w-5 h-5" />
          <span className="hidden lg:inline text-sm">BioPredict</span>
        </button>

        {/* Connexion — icone seule sur mobile */}
        <button onClick={() => navigate("/login")}
          className="flex items-center justify-center gap-1.5 px-2 lg:px-4 py-2 rounded-lg border-2 border-primary text-primary font-bold hover:bg-primary hover:text-primary-foreground transition-colors">
          <LogIn className="w-5 h-5" />
          <span className="hidden lg:inline text-sm">Connexion</span>
        </button>

        {/* Cercle BE */}
        <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-xs font-bold text-primary-foreground cursor-pointer hover:opacity-90 transition-opacity flex-shrink-0">
          BE
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
