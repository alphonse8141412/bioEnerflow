import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { useBioEnerflow } from "@/lib/bioenerflow-api";

const DonutCard = ({
  title, subtitle, data, centerLabel, centerValue, centerUnit, gradTop, border, shadow, titleColor,
}: {
  title: string;
  subtitle: string;
  data: { name: string; value: number; color: string; unite: string }[];
  centerLabel: string;
  centerValue: string;
  centerUnit: string;
  gradTop: string;
  border: string;
  shadow: string;
  titleColor: string;
}) => (
  <div className="card-dashboard" style={{
    background: `linear-gradient(180deg, ${gradTop} 0%, #fff 30%)`,
    border: `1px solid ${border}`,
    boxShadow: `0 2px 10px ${shadow}`,
  }}>
    <p className="text-base font-semibold mb-0.5" style={{ color: titleColor }}>{title}</p>
    <p className="text-sm text-muted-foreground mb-4">{subtitle}</p>

    <div style={{ position: "relative", height: "200px" }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={65}
            outerRadius={90}
            paddingAngle={3}
            dataKey="value"
            startAngle={90}
            endAngle={-270}
          >
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(v: any, _: any, props: any) =>
              [`${v} ${props?.payload?.unite ?? ""}`, props?.payload?.name]
            }
            contentStyle={{ borderRadius: "8px", fontSize: "13px" }}
          />
        </PieChart>
      </ResponsiveContainer>

      <div style={{
        position: "absolute", top: "50%", left: "50%",
        transform: "translate(-50%, -50%)", textAlign: "center", pointerEvents: "none",
      }}>
        <div style={{ fontSize: "11px", color: "#9CA3AF", fontWeight: 700 }}>{centerLabel}</div>
        <div style={{ fontSize: "27px", fontWeight: 800, lineHeight: 1.1, color: titleColor }}>{centerValue}</div>
        <div style={{ fontSize: "11px", color: "#9CA3AF", fontWeight: 700 }}>{centerUnit}</div>
      </div>
    </div>

    <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "16px" }}>
      {data.map((entry, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", fontWeight: 600 }}>
          <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: entry.color, flexShrink: 0 }} />
          <span>{entry.name} — {entry.value} {entry.unite}</span>
        </div>
      ))}
    </div>
  </div>
);

const BioEnerflowZones = () => {
  const { data } = useBioEnerflow(10000);
  const getVal = (code: string) => data[code]?.valeur ?? 0;

  const tempIn   = getVal("BIOENER_TEMP_IN");
  const ph       = getVal("BIOENER_PH");
  const pression = getVal("BIOENER_PRESSION_KPA");

  const digesteurData = [
    { name: "Temp. Digesteur", value: parseFloat(tempIn.toFixed(1)),    color: "#EA580C", unite: "°C"  },
    { name: "pH Substrat",     value: parseFloat((ph || 7).toFixed(2)), color: "#7C3AED", unite: "pH"  },
    { name: "Pression Biogaz", value: parseFloat(pression.toFixed(1)),  color: "#2563EB", unite: "kPa" },
  ];

  const ch4ppm = getVal("BIOENER_CH4_PPM");
  const ch4raw = getVal("BIOENER_CH4_RAW");
  const mq135  = getVal("BIOENER_MQ135");
  const total  = ch4ppm + ch4raw + mq135 || 1;
  const ch4Pct = Math.round((ch4ppm / total) * 100);

  const gazData = [
    { name: "CH4 (ppm)",  value: parseFloat(ch4ppm.toFixed(0)), color: "#16A34A", unite: "ppm" },
    { name: "CH4 brut",   value: parseFloat(ch4raw.toFixed(0)), color: "#0EA5E9", unite: "ADC" },
    { name: "MQ135 Air",  value: parseFloat(mq135.toFixed(0)),  color: "#78716C", unite: "ADC" },
  ];

  return (
    <div className="animate-fade-in" style={{ animationDelay: "560ms" }}>
      <h3 className="text-base font-semibold text-foreground mb-4">
        État du Digesteur &amp; Qualité du Biogaz
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DonutCard
          title="Paramètres du Digesteur"
          subtitle="Temp. interne · pH substrat · Pression biogaz"
          data={digesteurData}
          centerLabel="Temp. interne"
          centerValue={tempIn.toFixed(1)}
          centerUnit="°C"
          gradTop="#FFF7ED"
          border="#FED7AA"
          shadow="rgba(234,88,12,0.10)"
          titleColor="#C2410C"
        />
        <DonutCard
          title="Qualité du Gaz"
          subtitle="CH4 ppm · CH4 brut · MQ135 air"
          data={gazData}
          centerLabel="CH4"
          centerValue={`${ch4Pct}`}
          centerUnit="% part"
          gradTop="#F0FDF4"
          border="#BBF7D0"
          shadow="rgba(22,163,74,0.10)"
          titleColor="#15803D"
        />
      </div>
    </div>
  );
};

export default BioEnerflowZones;
