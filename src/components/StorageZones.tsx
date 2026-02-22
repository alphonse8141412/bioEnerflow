import { Thermometer, Droplets, Eye } from "lucide-react";

const storageZones = [
  {
    name: "Chambre Froide Oignons",
    status: "Actif",
    statusClass: "badge-success",
    temp: "5.6°C",
    tempLabel: "Optimal",
    humidity: "93%",
    humidityLabel: "6 mois",
    threshold: "99%",
    thresholdLabel: "5 mois",
    progress: 72,
    icon: "🧅",
  },
  {
    name: "Chambre Froide Pommes de Terre",
    status: "Vigilance",
    statusClass: "badge-warning",
    temp: "5.6°C",
    tempLabel: "Optimal",
    humidity: "93%",
    humidityLabel: "6 mois",
    threshold: "93%",
    thresholdLabel: "Estimé",
    progress: 58,
    icon: "🥔",
  },
];

const StorageZones = () => {
  return (
    <div className="animate-fade-in" style={{ animationDelay: "560ms" }}>
      <h3 className="text-base font-semibold text-foreground mb-4">Statut des Zones de Stockage</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {storageZones.map((zone) => (
          <div key={zone.name} className="card-dashboard">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="text-3xl">{zone.icon}</span>
                <div>
                  <p className="text-base font-semibold text-foreground">{zone.name}</p>
                  <p className="text-sm text-muted-foreground">Derr.</p>
                </div>
              </div>
              <span className={zone.statusClass}>{zone.status}</span>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1.5 mb-1.5">
                  <Thermometer className="w-5 h-5 text-primary" />
                  <span className="text-base text-muted-foreground">Tm</span>
                </div>
                <p className="text-3xl font-bold text-foreground">{zone.temp}</p>
                <p className="text-base text-muted-foreground mt-0.5">{zone.tempLabel}</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1.5 mb-1.5">
                  <Droplets className="w-5 h-5 text-primary" />
                  <span className="text-base text-muted-foreground">Humidité</span>
                </div>
                <p className="text-3xl font-bold text-foreground">{zone.humidity}</p>
                <p className="text-base text-muted-foreground mt-0.5">{zone.humidityLabel}</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1.5 mb-1.5">
                  <Eye className="w-5 h-5 text-accent" />
                  <span className="text-base text-muted-foreground">Threshold</span>
                </div>
                <p className="text-3xl font-bold text-foreground">{zone.threshold}</p>
                <p className="text-base text-muted-foreground mt-0.5">{zone.thresholdLabel}</p>
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full h-2.5 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all duration-700"
                style={{ width: `${zone.progress}%` }}
              />
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-sm text-muted-foreground">Capacité utilisée</span>
              <span className="text-sm font-medium text-foreground">{zone.progress}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StorageZones;
