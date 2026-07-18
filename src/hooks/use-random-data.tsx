import * as React from "react";

type SlotStatus = "connected" | "defrost" | "empty";

type KPI = {
  icon?: any;
  label: string;
  value: string;
  unit?: string;
  sub?: string;
  badge?: string;
  badgeClass?: string;
  iconBg?: string;
  iconColor?: string;
  money?: boolean;
};

type SummaryCard = { id: number; label: string; value: string; badge: string };

type Alert = { id: number; title: string; time: string; level?: string };

type Zone = {
  name: string;
  status: string;
  statusClass: string;
  temp: string;
  tempLabel: string;
  humidity: string;
  humidityLabel: string;
  threshold: string;
  thresholdLabel: string;
  progress: number;
  icon: string;
};

type Anomaly = {
  id: string;
  type: string;
  sensor: string;
  message: string;
  recommendation: string;
  severity: "info" | "warning" | "critical";
  timestamp: number;
};

type RandomDataState = {
  kpis: KPI[];
  summaryCards: SummaryCard[];
  criticalAlerts: Alert[];
  recentAlerts: Alert[];
  smallChartData: { name: string; value: number }[];
  tempData: { time: string; oignon: number; patate: number }[];
  energyData: { day: string; production: number; consommation: number }[];
  storageZones: Zone[] & { tempNum?: number }[];
  // new
  ethylene: number;
  battery: number; // percentage
  anomalies: Anomaly[];
  zoneHistories: Record<string, { t: number; v: number }[]>;
};

const RandomDataContext = React.createContext<RandomDataState | undefined>(undefined);

function rand(min: number, max: number, precision = 1) {
  const v = Math.random() * (max - min) + min;
  return Math.round(v * precision) / precision;
}

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function timeAgoLabel() {
  const mins = randInt(1, 600);
  if (mins < 60) return `il y a ${mins}m`;
  const h = Math.floor(mins / 60);
  return `il y a ${h}h`;
}

// Helper to compute value hours ago from history
function getValueHoursAgo(history: { t: number; v: number }[], hours: number) {
  const cutoff = Date.now() - hours * 60 * 60 * 1000;
  for (let i = history.length - 1; i >= 0; i--) {
    if (history[i].t <= cutoff) return history[i].v;
  }
  // fallback to oldest
  return history.length ? history[0].v : undefined;
}

export const RandomDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // persistent histories across updates
  const historiesRef = React.useRef<{ ethylene: { t: number; v: number }[]; battery: { t: number; v: number }[]; zones: Record<string, { t: number; v: number }[]> } | null>(null);

  if (!historiesRef.current) {
    historiesRef.current = { ethylene: [], battery: [], zones: {} } as any;
  }

  const createBaseState = () => {
    const tempData = ["00h", "04h", "08h", "12h", "16h", "20h", "24h"].map((t) => ({
      time: t,
      oignon: Number((rand(0.5, 6, 10)).toFixed(1)),
      patate: Number((rand(2, 8, 10)).toFixed(1)),
    }));

    const days = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
    const energyData = days.map((d) => ({ day: d, production: randInt(20, 70), consommation: randInt(10, 60) }));

    const kpis: KPI[] = [
      { label: "Température", value: `${rand(0.5, 6, 10).toFixed(1)}`, unit: "°C", sub: "Oignons en Terre", badge: "Optimal" },
      { label: "Prédiction IA", value: `${randInt(50, 95)}`, unit: "%", sub: "Contrôle basé sur l'humidité", badge: "Actif" },
      { label: "Risque de détérioration", value: ["Faible", "Moyen", "Élevé"][randInt(0, 2)], sub: "Oignons · 4 mois restants", badge: "Optimal" },
      { label: "Production Énergie", value: `${rand(0.5, 3, 10).toFixed(1)}`, unit: "kW", sub: "Traque avec hicis Faites", badge: "Optimal", money: true },
    ];

    const summaryCards: SummaryCard[] = [
      { id: 1, label: "Température", value: `${rand(0.5, 6, 10).toFixed(1)} °C`, badge: randInt(0, 1) ? "Critique" : "Bon" },
      { id: 2, label: "Humidité", value: `${randInt(40, 98)} %`, badge: "Bon" },
      { id: 3, label: "CO₂", value: `${randInt(200, 800)} ppm`, badge: "Bon" },
      { id: 4, label: "Nitrate mg.", value: `${randInt(100, 400)} ppm`, badge: "Sensible" },
      { id: 5, label: "Stocks", value: `${randInt(1000, 10000)} kg`, badge: `${randInt(0, 3)} critiques` },
    ];

    const criticalAlerts: Alert[] = [
      { id: 1, title: "Défaillance du groupe Frigid - Zone - 880m 3°C min", time: timeAgoLabel(), level: "critique" },
      { id: 2, title: "Humidité aux limites -> 75%", time: timeAgoLabel(), level: "vigilance" },
      { id: 3, title: "Éthylène en hausse - Bruit: Détresse", time: timeAgoLabel(), level: "critique" },
    ];

    const recentAlerts: Alert[] = [
      { id: 1, title: "Humidité Pole Terre à 88% - Zone3 - sous le seuil", time: timeAgoLabel() },
      { id: 2, title: "Ventilation automatique Zone Oignons", time: timeAgoLabel() },
      { id: 3, title: "Capteur ESP32-03 mis à jour - succes", time: timeAgoLabel() },
    ];

    const storageZones: Zone[] = [
      { name: "Chambre Froide Oignons", status: "Actif", statusClass: "badge-success", temp: `${rand(0.5, 6, 10).toFixed(1)}°C`, tempLabel: "Optimal", humidity: `${randInt(60, 98)}%`, humidityLabel: `6 mois`, threshold: `${randInt(80, 99)}%`, thresholdLabel: `5 mois`, progress: randInt(10, 95), icon: "🧅" },
      { name: "Chambre Froide Pommes de Terre", status: "Vigilance", statusClass: "badge-warning", temp: `${rand(1.5, 8, 10).toFixed(1)}°C`, tempLabel: "Optimal", humidity: `${randInt(50, 98)}%`, humidityLabel: `6 mois`, threshold: `${randInt(70, 95)}%`, thresholdLabel: `Estimé`, progress: randInt(10, 90), icon: "🥔" },
    ];

    // also attach numeric temp for histories
    const storageZonesWithNum = storageZones.map((z) => {
      const num = Number(z.temp.replace("°C", ""));
      return { ...z, tempNum: num };
    });

    return { kpis, summaryCards, criticalAlerts, recentAlerts, smallChartData: Array.from([0, 20, 30, 110, 130]).map((n) => ({ name: `${n}`, value: randInt(0, 30) })), tempData, energyData, storageZones: storageZonesWithNum } as any;
  };

  // initial state
  const [state, setState] = React.useState<RandomDataState>(() => {
    const base = createInitialState();
    // seed histories
    historiesRef.current!.ethylene.push({ t: Date.now(), v: Number((rand(0.1, 0.4, 100)).toFixed(2)) });
    historiesRef.current!.battery.push({ t: Date.now(), v: randInt(40, 100) });
    // seed zones
    historiesRef.current!.zones = {};
    base.storageZones.forEach((z: any) => {
      historiesRef.current!.zones[z.name] = [{ t: Date.now(), v: z.tempNum ?? Number(z.temp.replace("°C", "")) }];
    });

    return {
      ...base,
      ethylene: historiesRef.current!.ethylene[historiesRef.current!.ethylene.length - 1].v,
      battery: historiesRef.current!.battery[historiesRef.current!.battery.length - 1].v,
      anomalies: [],
      zoneHistories: historiesRef.current!.zones,
    } as RandomDataState;
  });

  // Helper to create an initial base state (wrapped to avoid hoisting issues)
  function createInitialState() {
    return createBaseState();
  }

  React.useEffect(() => {
    const prune = () => {
      const cutoff = Date.now() - 6 * 60 * 60 * 1000; // keep 6h
      historiesRef.current!.ethylene = historiesRef.current!.ethylene.filter((p) => p.t >= cutoff);
      historiesRef.current!.battery = historiesRef.current!.battery.filter((p) => p.t >= cutoff);
      Object.keys(historiesRef.current!.zones).forEach((zn) => {
        historiesRef.current!.zones[zn] = historiesRef.current!.zones[zn].filter((p) => p.t >= cutoff);
      });
    };

    const detectAnomalies = (ethyleneVal: number, batteryVal: number) => {
      const anomalies: Anomaly[] = [];
      const ethHistory = historiesRef.current!.ethylene;
      const eth3 = getValueHoursAgo(ethHistory, 3) as number | undefined;
      // Detect ethylene spike
      const ETH_CRITICAL = 0.5; // ppm
      if (eth3 !== undefined) {
        if (ethyleneVal >= ETH_CRITICAL && (ethyleneVal / (eth3 || 0.001) >= 2 || ethyleneVal - eth3 >= 0.3)) {
          anomalies.push({ id: `eth-${Date.now()}`, type: "ethylene", sensor: "global", message: `Pic d'éthylène détecté: ${ethyleneVal} ppm`, recommendation: "Ouvrir les vannes d'évacuation immédiatement.", severity: "critical", timestamp: Date.now() });
        }
      }
      // Battery low
      const BATTERY_CRITICAL = 20; // %
      if (batteryVal <= BATTERY_CRITICAL) {
        anomalies.push({ id: `bat-${Date.now()}`, type: "battery", sensor: "global", message: `Batterie faible: ${batteryVal}%`, recommendation: "Basculer sur l'énergie réseau ou réduire la puissance du compresseur.", severity: "warning", timestamp: Date.now() });
      }
      return anomalies;
    };

    const id = setInterval(() => {
      // update base readings
      const base = createBaseState();

      // generate ethylene and battery
      const newEth = Number((rand(0.05, 1.2, 100)).toFixed(2));
      const newBat = randInt(8, 100);

      historiesRef.current!.ethylene.push({ t: Date.now(), v: newEth });
      historiesRef.current!.battery.push({ t: Date.now(), v: newBat });
      prune();

      const newZones = base.storageZones.map((z: any) => {
        const tempNum = Number(z.temp.replace("°C", ""));
        const name = z.name;
        if (!historiesRef.current!.zones[name]) historiesRef.current!.zones[name] = [];
        historiesRef.current!.zones[name].push({ t: Date.now(), v: tempNum });
        return { ...z, tempNum };
      });

      const anomalies = detectAnomalies(newEth, newBat);

      setState({
        ...base,
        storageZones: newZones,
        ethylene: newEth,
        battery: newBat,
        anomalies,
        zoneHistories: historiesRef.current!.zones,
      } as RandomDataState);
    }, 180000);

    return () => clearInterval(id);
  }, []);

  return <RandomDataContext.Provider value={state}>{children}</RandomDataContext.Provider>;
};

export function useRandomData() {
  const ctx = React.useContext(RandomDataContext);
  if (!ctx) throw new Error("useRandomData must be used within RandomDataProvider");
  return ctx;
}
