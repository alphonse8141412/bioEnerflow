import { useState, useEffect } from "react";
import {
  Area, AreaChart, Bar, BarChart,
  CartesianGrid, ResponsiveContainer,
  Tooltip, XAxis, YAxis, Legend,
} from "recharts";
import { useBioEnerflow } from "@/lib/bioenerflow-api";

const historyBuffer: { time: string; temp: number; hum: number }[] = [];

const DashboardCharts = () => {
  const { env, loading } = useBioEnerflow(10000);
  const [tempHumData, setTempHumData] = useState<typeof historyBuffer>([]);

  useEffect(() => {
    if (loading) return;
    const temp = env.temp?.valeur ?? 0;
    const hum  = env.hum?.valeur ?? 0;
    const now = new Date().toLocaleTimeString("fr-FR", {
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    });
    historyBuffer.push({ time: now, temp, hum });
    if (historyBuffer.length > 20) historyBuffer.shift();
    setTempHumData([...historyBuffer]);
  }, [env.temp?.valeur, env.hum?.valeur, loading]);

  const envData = [
    { name: "Luminosité",   valeur: env.lum?.valeur ?? 0,   unite: "lux" },
    { name: "MQ135 Air",    valeur: 0, unite: "ppm" },
    { name: "Élévation",    valeur: env.elevation?.valeur ?? 0, unite: "m" },
    { name: "Pression Atm", valeur: env.atmos?.valeur ?? 0, unite: "hPa" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

      {/* Courbe Temp + Humidité */}
      <div className="card-dashboard animate-fade-in" style={{
        animationDelay: "320ms",
        background: "linear-gradient(180deg, #F0FDF4 0%, #fff 30%)",
        border: "1px solid #BBF7D0",
        boxShadow: "0 2px 10px rgba(22,163,74,0.08)",
      }}>
        <h3 className="text-base font-semibold mb-1" style={{ color: "#15803D" }}>
          Température & Humidité (temps réel)
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          SEN0500 — mise à jour toutes les 10s
        </p>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={tempHumData}>
              <defs>
                <linearGradient id="gradTemp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#EA580C" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#EA580C" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="gradHum" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#2563EB" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(140,10%,90%)" />
              <XAxis dataKey="time" tick={{ fontSize: 11 }} stroke="hsl(160,5%,50%)"
                interval="preserveStartEnd" />
              <YAxis yAxisId="temp" tick={{ fontSize: 11 }} stroke="#EA580C"
                unit="°C" domain={["auto","auto"]} />
              <YAxis yAxisId="hum" orientation="right" tick={{ fontSize: 11 }}
                stroke="#2563EB" unit="%" domain={[0,100]} />
              <Tooltip contentStyle={{ borderRadius: "8px", fontSize: "13px" }} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: "13px" }} />
              <Area yAxisId="temp" type="monotone" dataKey="temp"
                stroke="#EA580C" fill="url(#gradTemp)"
                strokeWidth={2.5} name="Température (°C)" dot={false} />
              <Area yAxisId="hum" type="monotone" dataKey="hum"
                stroke="#2563EB" fill="url(#gradHum)"
                strokeWidth={2.5} name="Humidité (%)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Barres Environnement */}
      <div className="card-dashboard animate-fade-in" style={{
        animationDelay: "400ms",
        background: "linear-gradient(180deg, #FAF5FF 0%, #fff 30%)",
        border: "1px solid #E9D5FF",
        boxShadow: "0 2px 10px rgba(124,58,237,0.08)",
      }}>
        <h3 className="text-base font-semibold mb-1" style={{ color: "#6D28D9" }}>
          Paramètres Environnementaux
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Luminosité · Élévation · Pression atmosphérique
        </p>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={envData} layout="vertical" margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
              <defs>
                <linearGradient id="gradBar" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%"  stopColor="#A78BFA" />
                  <stop offset="100%" stopColor="#7C3AED" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(140,10%,90%)" />
              <XAxis type="number" tick={{ fontSize: 11 }} stroke="hsl(160,5%,50%)" />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }}
                stroke="hsl(160,5%,50%)" width={78} />
              <Tooltip
                contentStyle={{ borderRadius: "8px", fontSize: "13px" }}
                formatter={(v: any, _: any, props: any) => [
                  `${v} ${props?.payload?.unite ?? ""}`, "Valeur"
                ]}
              />
              <Bar dataKey="valeur" radius={[0,6,6,0]}
                fill="url(#gradBar)"
                label={{ position: "right", fontSize: 11, fill: "#6D28D9",
                  formatter: (v: any) => v > 0 ? `${v}` : "0" }} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};

export default DashboardCharts;
