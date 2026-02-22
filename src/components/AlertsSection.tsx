import { AlertTriangle, AlertCircle, RefreshCw, Wind } from "lucide-react";

const AlertsSection = () => {
  return (
    <div className="space-y-3 animate-fade-in" style={{ animationDelay: "480ms" }}>
      {/* Critical */}
      <div className="flex items-center gap-4 p-4 rounded-xl bg-destructive/10 border border-destructive/20">
        <div className="w-10 h-10 rounded-lg bg-destructive/20 flex items-center justify-center shrink-0">
          <AlertCircle className="w-5 h-5 text-destructive" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-base font-semibold text-destructive">Alertes Critiques</p>
          <p className="text-sm text-foreground/70 mt-0.5">
            Tour froide n°17&thinsp;·&thinsp;Température hors limite Zone 3
          </p>
        </div>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-destructive text-destructive-foreground text-sm font-medium hover:opacity-90 transition-opacity shrink-0">
          <RefreshCw className="w-4 h-4" />
          Résoudre
        </button>
      </div>

      {/* Warning */}
      <div className="flex items-center gap-4 p-4 rounded-xl bg-accent/10 border border-accent/20">
        <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-5 h-5 text-accent" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-base font-semibold text-accent">Alertes Vigilance</p>
          <p className="text-sm text-foreground/70 mt-0.5">
            Haute humidité hors limite Zone 3
          </p>
        </div>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-accent text-accent text-sm font-medium hover:bg-accent/10 transition-colors shrink-0">
          <RefreshCw className="w-4 h-4" />
          Résoudre
        </button>
      </div>

      {/* Gas Level */}
      <div className="flex items-center gap-4 p-4 rounded-xl bg-orange-500/10 border border-orange-500/20">
        <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center shrink-0">
          <Wind className="w-5 h-5 text-orange-500" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-base font-semibold text-orange-500">Alertes Niveaux de Gaz</p>
          <p className="text-sm text-foreground/70 mt-0.5">
            Concentration CO₂ élevée&thinsp;·&thinsp;Ventilation insuffisante Zone 2
          </p>
        </div>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-orange-500 text-orange-500 text-sm font-medium hover:bg-orange-500/10 transition-colors shrink-0">
          <RefreshCw className="w-4 h-4" />
          Résoudre
        </button>
      </div>
    </div>
  );
};

export default AlertsSection;
