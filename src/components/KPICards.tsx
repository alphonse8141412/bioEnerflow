import { Thermometer, Droplet, Flame, Gauge } from "lucide-react";
import { useBioEnerflow } from "@/lib/bioenerflow-api";

type Status = "Normal" | "Basse" | "Haute" | "Elevé";

const STATUS_STYLE: Record<Status, { bg: string; text: string }> = {
  Normal: { bg: "#DCFCE7", text: "#16A34A" },
  Basse:  { bg: "#FEF3C7", text: "#B45309" },
  Haute:  { bg: "#FEF3C7", text: "#B45309" },
  "Elevé":{ bg: "#FEE2E2", text: "#B91C1C" },
};

type Theme = {
  gradTop: string;
  border: string;
  iconBg: string;
  iconColor: string;
  shadow: string;
  unitColor: string;
};

const THEMES: Record<"temp" | "hum" | "ch4" | "pression", Theme> = {
  temp:     { gradTop: "#FFF7ED", border: "#FED7AA", iconBg: "#FED7AA", iconColor: "#EA580C", shadow: "rgba(234,88,12,0.10)",  unitColor: "#9A6B4C" },
  hum:      { gradTop: "#EFF6FF", border: "#BFDBFE", iconBg: "#BFDBFE", iconColor: "#2563EB", shadow: "rgba(37,99,235,0.10)",  unitColor: "#5B7FB0" },
  ch4:      { gradTop: "#F0FDF4", border: "#BBF7D0", iconBg: "#BBF7D0", iconColor: "#16A34A", shadow: "rgba(22,163,74,0.10)",  unitColor: "#5B8A6B" },
  pression: { gradTop: "#FAF5FF", border: "#E9D5FF", iconBg: "#E9D5FF", iconColor: "#7C3AED", shadow: "rgba(124,58,237,0.10)", unitColor: "#8B6BAD" },
};

function KPICard({
  icon, theme, value, unit, label, status, valueColor,
}: {
  icon: React.ReactNode;
  theme: Theme;
  value: string;
  unit: string;
  label: string;
  status: Status;
  valueColor: string;
}) {
  const s = STATUS_STYLE[status];
  return (
    <div style={{
      background: `linear-gradient(180deg, ${theme.gradTop} 0%, #fff 55%)`,
      border: `1px solid ${theme.border}`,
      borderRadius: "16px",
      padding: "16px",
      boxShadow: `0 2px 8px ${theme.shadow}`,
      display: "flex",
      flexDirection: "column",
      gap: "10px",
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{
          width: "38px", height: "38px", borderRadius: "10px",
          background: theme.iconBg, display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          {icon}
        </div>
        <span style={{
          fontSize: "11px", fontWeight: 700, color: s.text,
          background: s.bg, borderRadius: "100px", padding: "3px 10px",
        }}>
          {status}
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: "4px" }}>
        <span style={{ fontSize: "30px", fontWeight: 800, color: valueColor }}>{value}</span>
        <span style={{ fontSize: "14px", fontWeight: 600, color: theme.unitColor }}>{unit}</span>
      </div>
      <div style={{ fontSize: "12px", fontWeight: 700, color: "#78716C", textTransform: "uppercase", letterSpacing: "0.03em" }}>
        {label}
      </div>
    </div>
  );
}

export function KPICards() {
  const { env, digesteur, gaz, loading, error } = useBioEnerflow(10000);

  if (loading) return <div style={{ color: "#9CA3AF", padding: 20 }}>Chargement des capteurs...</div>;
  if (error) return <div style={{ color: "#EF4444", padding: 20 }}>{error}</div>;

  const temp = env.temp?.valeur ?? 0;
  const hum = env.hum?.valeur ?? 0;
  const ch4 = gaz.ch4_ppm?.valeur ?? 0;
  const pression = digesteur.pression?.valeur ?? 0;

  const tempStatus: Status = temp === 0 ? "Basse" : temp > 45 ? "Elevé" : temp > 35 ? "Haute" : "Normal";
  const humStatus: Status = hum === 0 ? "Basse" : hum > 95 ? "Elevé" : hum > 85 ? "Haute" : "Normal";
  const ch4Status: Status = ch4 === 0 ? "Normal" : ch4 > 8000 ? "Elevé" : ch4 > 5000 ? "Haute" : "Normal";
  const pressionStatus: Status = pression === 0 ? "Basse" : pression > 200 ? "Elevé" : pression > 150 ? "Haute" : "Normal";

  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(2, 1fr)",
      gap: "12px",
      marginBottom: "20px",
    }}>
      <KPICard
        icon={<Thermometer size={19} color={THEMES.temp.iconColor} />}
        theme={THEMES.temp}
        value={temp.toFixed(1)} unit="°C"
        label="Température Ambiante" status={tempStatus} valueColor="#EA580C"
      />
      <KPICard
        icon={<Droplet size={19} color={THEMES.hum.iconColor} />}
        theme={THEMES.hum}
        value={hum.toFixed(1)} unit="%"
        label="Humidité Ambiante" status={humStatus} valueColor="#2563EB"
      />
      <KPICard
        icon={<Flame size={19} color={THEMES.ch4.iconColor} />}
        theme={THEMES.ch4}
        value={ch4.toFixed(0)} unit="ppm"
        label="Méthane CH4" status={ch4Status} valueColor="#16A34A"
      />
      <KPICard
        icon={<Gauge size={19} color={THEMES.pression.iconColor} />}
        theme={THEMES.pression}
        value={pression.toFixed(1)} unit="kPa"
        label="Pression Biogaz" status={pressionStatus} valueColor="#7C3AED"
      />
    </div>
  );
}

export default KPICards;
