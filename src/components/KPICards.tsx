import { Thermometer, Brain, ShieldAlert, Zap } from "lucide-react";

const kpis = [
  {
    icon: Thermometer,
    label: "Température",
    value: "1.7",
    unit: "°C",
    sub: "Oignons en Terre",
    badge: "Optimal",
    badgeClass: "badge-success",
    iconBg: "bg-secondary",
    iconColor: "text-primary",
  },
  {
    icon: Brain,
    label: "Prédiction IA",
    value: "73",
    unit: "%",
    sub: "Contrôle basé sur l'humidité",
    badge: "Actif",
    badgeClass: "badge-success",
    iconBg: "bg-accent/10",
    iconColor: "text-accent",
  },
  {
    icon: ShieldAlert,
    label: "Risque de détérioration",
    value: "Faible",
    unit: "",
    sub: "Oignons · 4 mois restants",
    badge: "Optimal",
    badgeClass: "badge-success",
    iconBg: "bg-secondary",
    iconColor: "text-primary",
  },
  {
    icon: Zap,
    label: "Production Énergie",
    value: "1.4",
    unit: "kW",
    sub: "Traque avec hicis Faites",
    badge: "Optimal",
    badgeClass: "badge-success",
    iconBg: "bg-accent/10",
    iconColor: "text-accent",
    money: true,
  },
];

const KPICards = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {kpis.map((kpi, i) => (
        <div
          key={kpi.label}
          className="card-dashboard animate-fade-in"
          style={{ animationDelay: `${i * 80}ms` }}
        >
          <div className="flex items-start justify-between mb-3">
            <div className={`w-10 h-10 rounded-lg ${kpi.iconBg} flex items-center justify-center`}>
              <kpi.icon className={`w-5 h-5 ${kpi.iconColor}`} />
            </div>
            <span className={kpi.badgeClass}>{kpi.badge}</span>
          </div>

          <div className="mb-1">
            {kpi.money ? (
              <span className="kpi-value text-foreground">
                ${kpi.value}
                <span className="kpi-unit">{kpi.unit}</span>
              </span>
            ) : kpi.unit ? (
              <span className="kpi-value text-foreground">
                {kpi.value}
                <span className="kpi-unit">{kpi.unit}</span>
              </span>
            ) : (
              <span className="text-2xl font-bold text-foreground">{kpi.value}</span>
            )}
          </div>

          <p className="kpi-label">{kpi.label}</p>
          <p className="text-xs text-muted-foreground mt-1">{kpi.sub}</p>
        </div>
      ))}
    </div>
  );
};

export default KPICards;
