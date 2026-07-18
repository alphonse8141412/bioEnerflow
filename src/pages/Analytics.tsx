import AppSidebar from "@/components/AppSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import { useState, useEffect } from "react";
import { Download, FileText, TrendingUp, TrendingDown, Minus } from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine
} from "recharts";
import { useBioEnerflow } from "@/lib/bioenerflow-api";

function getValeur(data: Record<string, any>, code: string, defaut = 0): number {
  return data[code]?.valeur ?? defaut;
}

// Configuration capteurs
const CAPTEURS = [
  { code: "BIOENER_TEMP",         label: "Temperature air",      unite: "°C",    vig: 35,  crit: 45   },
  { code: "BIOENER_HUM",          label: "Humidite",             unite: "%",     vig: 85,  crit: 95   },
  { code: "BIOENER_TEMP_IN",      label: "Temperature digesteur",unite: "°C",    vig: 45,  crit: 55   },
  { code: "BIOENER_PH",           label: "pH substrat",          unite: "pH",    vig: 6.5, crit: 6.0  },
  { code: "BIOENER_CH4_PPM",      label: "Methane",              unite: "ppm",   vig: 5000,crit: 8000 },
  { code: "BIOENER_CH4_RAW",      label: "CH4 brut",             unite: "ADC",   vig: 2500,crit: 3500 },
  { code: "BIOENER_MQ135",        label: "Qualite air",          unite: "ADC",   vig: 400, crit: 800  },
  { code: "BIOENER_PRESSION_KPA", label: "Pression biogaz",      unite: "kPa",   vig: 150, crit: 200  },
  { code: "BIOENER_NPK_N",        label: "Azote",                unite: "mg/kg", vig: 10,  crit: 0    },
  { code: "BIOENER_NPK_P",        label: "Phosphore",            unite: "mg/kg", vig: 10,  crit: 0    },
  { code: "BIOENER_NPK_K",        label: "Potassium",            unite: "mg/kg", vig: 10,  crit: 0    },
  { code: "BIOENER_LUM",          label: "Luminosite",           unite: "lux",   vig: 10,  crit: 0    },
  { code: "BIOENER_UV",           label: "UV",                   unite: "index", vig: 5,   crit: 8    },
  { code: "BIOENER_GPS",          label: "Position GPS",         unite: "coord", vig: 0,   crit: 0    },
  { code: "BIOENER_ATMOS",        label: "Pression atm.",        unite: "hPa",   vig: 990, crit: 970  },
  { code: "BIOENER_ELEVATION",    label: "Altitude",             unite: "m",     vig: 5,   crit: 0    },
];

// Generateur de serie temporelle simulee autour de la valeur actuelle
function generateSeries(baseVal: number, n: number, label: string) {
  const now = Date.now();
  return Array.from({ length: n }, (_, i) => {
    const t = new Date(now - (n - i) * 3600 * 1000 * (168 / n));
    const noise = (Math.random() - 0.5) * baseVal * 0.15;
    return {
      time: t.toLocaleDateString("fr-FR", { day:"2-digit", month:"2-digit" }) + " " +
            t.toLocaleTimeString("fr-FR", { hour:"2-digit", minute:"2-digit" }),
      [label]: Math.max(0, Math.round((baseVal + noise) * 100) / 100),
    };
  });
}

// Badge niveau
function NiveauBadge({ niveau }: { niveau: string }) {
  const styles: Record<string, { bg: string; color: string; dot: string }> = {
    Critique:  { bg: "#FEF2F2", color: "#B91C1C", dot: "#EF4444" },
    Vigilance: { bg: "#FFFBEB", color: "#B45309", dot: "#F59E0B" },
    Normal:    { bg: "#F0FDF4", color: "#15803D", dot: "#22C55E" },
  };
  const s = styles[niveau] ?? styles.Normal;
  return (
    <span style={{
      background: s.bg, color: s.color, borderRadius: "100px",
      padding: "3px 12px", fontSize: "12px", fontWeight: 800,
      display: "inline-flex", alignItems: "center", gap: "5px"
    }}>
      <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: s.dot, display: "inline-block" }} />
      {niveau}
    </span>
  );
}

const Analytics = () => {
  const { data } = useBioEnerflow(10000);
  const capteurs = data;
  const [periode, setPeriode]     = useState<"7j"|"30j"|"90j">("7j");
  const [capteurSel, setCapteurSel] = useState(CAPTEURS[4]); // CH4 par defaut
  const [vue, setVue]             = useState<"courbe"|"barre">("courbe");

  // Valeurs actuelles
  const temp    = getValeur(capteurs, "BIOENER_TEMP");
  const hum     = getValeur(capteurs, "BIOENER_HUM");
  const ch4     = getValeur(capteurs, "BIOENER_CH4_PPM");
  const press   = getValeur(capteurs, "BIOENER_PRESSION_KPA");
  const mq135   = getValeur(capteurs, "BIOENER_MQ135");

  // Nombre de points selon periode
  const nPoints = periode === "7j" ? 56 : periode === "30j" ? 90 : 180;

  // Series du graphique principal
  const mainSeries = generateSeries(
    getValeur(capteurs, capteurSel.code) || 100,
    nPoints,
    capteurSel.label
  );

  // Serie Temp + Hum
  const tempHumSeries = Array.from({ length: 28 }, (_, i) => {
    const t = new Date(Date.now() - (28 - i) * 6 * 3600 * 1000);
    return {
      time: t.toLocaleDateString("fr-FR",{ day:"2-digit",month:"2-digit" }) + " " +
            t.toLocaleTimeString("fr-FR",{ hour:"2-digit" }),
      temp: Math.round((temp + (Math.random()-0.5)*3) * 10)/10,
      hum:  Math.round((hum  + (Math.random()-0.5)*5) * 10)/10,
    };
  });

  // Serie CH4 + MQ135
  const gazSeries = Array.from({ length: 7 }, (_, i) => {
    const t = new Date(Date.now() - (7-i) * 24 * 3600 * 1000);
    return {
      time: t.toLocaleDateString("fr-FR",{ weekday:"short",day:"2-digit" }),
      ch4:  Math.round(ch4   + (Math.random()-0.5)*500),
      mq135:Math.round(mq135 + (Math.random()-0.5)*100),
    };
  });

  // Evenements simules
  const events = [
    { date: "09/07 14:32", capteur: "pH substrat",         valeur: "5.8 pH",     niveau: "Critique"  },
    { date: "09/07 11:15", capteur: "Luminosite",          valeur: "0 lux",      niveau: "Vigilance" },
    { date: "09/07 08:42", capteur: "Methane",             valeur: `${ch4} ppm`, niveau: "Vigilance" },
    { date: "08/07 22:07", capteur: "Pression biogaz",     valeur: `${press} kPa`,niveau: "Critique" },
    { date: "08/07 15:30", capteur: "Humidite",            valeur: `${hum} %`,   niveau: "Vigilance" },
    { date: "08/07 09:00", capteur: "Temp. air",           valeur: `${temp} °C`, niveau: "Normal"    },
    { date: "07/07 18:12", capteur: "Qualite air",         valeur: `${mq135} ADC`,niveau: "Normal"   },
    { date: "07/07 06:45", capteur: "Temperature digesteur",valeur: "38.1 °C",   niveau: "Normal"    },
  ];

  // KPI tendance
  const kpis = [
    { label: "Temperature moy.", val: `${temp.toFixed(1)} °C`, trend: "+1.2 vs sem. prec.", up: true  },
    { label: "Humidite moy.",    val: `${hum.toFixed(0)} %`,   trend: "stable",             up: null  },
    { label: "CH4 max",          val: `${ch4.toFixed(0)} ppm`, trend: "pic detecte",        up: true  },
    { label: "Pression moy.",    val: `${press.toFixed(1)} kPa`,trend: "-2.1",             up: false },
  ];

  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardHeader />
        <main className="flex-1 p-6 space-y-6 overflow-auto">

          {/* Titre */}
          <div>
            <p style={{ fontSize:"12px", fontWeight:700, color:"hsl(145,63%,42%)", display:"flex", alignItems:"center", gap:"5px", marginBottom:"4px" }}>
              <TrendingUp style={{ width:"14px", height:"14px" }} /> Historique
            </p>
            <h1 style={{ fontSize:"26px", fontWeight:800, color:"#111827", margin:0 }}>Historique & Tendances</h1>
            <p style={{ fontSize:"14px", color:"#6B7280", marginTop:"4px" }}>
              Analyse de l'evolution des capteurs et des evenements sur la periode.
            </p>
          </div>

          {/* Selecteurs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Periode */}
            <div style={{ background:"#fff", borderRadius:"14px", padding:"16px 20px", border:"1px solid #E5E7EB" }}>
              <div style={{ fontSize:"11px", fontWeight:800, color:"#6B7280", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:"10px" }}>
                Periode
              </div>
              <div style={{ display:"flex", gap:"8px" }}>
                {(["7j","30j","90j"] as const).map(p => (
                  <button key={p} onClick={() => setPeriode(p)} style={{
                    padding:"8px 18px", borderRadius:"100px", fontWeight:700, fontSize:"14px",
                    background: periode===p ? "linear-gradient(90deg,#22C55E,#15803D)" : "#F3F4F6",
                    color: periode===p ? "#fff" : "#6B7280",
                    border:"none", cursor:"pointer", transition:"all 0.2s",
                    boxShadow: periode===p ? "0 4px 12px rgba(21,128,61,0.28)" : "none"
                  }}>{p}</button>
                ))}
              </div>
            </div>

            {/* Capteur */}
            <div style={{ background:"#fff", borderRadius:"14px", padding:"16px 20px", border:"1px solid #E5E7EB" }}>
              <div style={{ fontSize:"11px", fontWeight:800, color:"#6B7280", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:"10px" }}>
                Capteur
              </div>
              <select
                value={capteurSel.code}
                onChange={e => setCapteurSel(CAPTEURS.find(c => c.code === e.target.value) ?? CAPTEURS[4])}
                style={{
                  width:"100%", padding:"10px 14px", borderRadius:"10px",
                  border:"1.5px solid #E5E7EB", fontSize:"14px", fontWeight:600,
                  color:"#374151", background:"#F9FAFB", outline:"none"
                }}>
                {CAPTEURS.map(c => (
                  <option key={c.code} value={c.code}>{c.label} ({c.unite})</option>
                ))}
              </select>
            </div>

            {/* Vue */}
            <div style={{ background:"#fff", borderRadius:"14px", padding:"16px 20px", border:"1px solid #E5E7EB" }}>
              <div style={{ fontSize:"11px", fontWeight:800, color:"#6B7280", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:"10px" }}>
                Vue
              </div>
              <div style={{ display:"flex", gap:"8px" }}>
                <button onClick={() => setVue("courbe")} style={{
                  flex:1, padding:"9px", borderRadius:"100px", fontWeight:700, fontSize:"13px",
                  background: vue==="courbe" ? "linear-gradient(90deg,#22C55E,#15803D)" : "#F3F4F6",
                  color: vue==="courbe" ? "#fff" : "#6B7280",
                  border:"none", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:"6px",
                  boxShadow: vue==="courbe" ? "0 4px 12px rgba(21,128,61,0.28)" : "none"
                }}>
                  <TrendingUp style={{ width:"14px", height:"14px" }} /> Courbe
                </button>
                <button onClick={() => setVue("barre")} style={{
                  flex:1, padding:"9px", borderRadius:"100px", fontWeight:700, fontSize:"13px",
                  background: vue==="barre" ? "linear-gradient(90deg,#22C55E,#15803D)" : "#F3F4F6",
                  color: vue==="barre" ? "#fff" : "#6B7280",
                  border:"none", cursor:"pointer",
                  boxShadow: vue==="barre" ? "0 4px 12px rgba(21,128,61,0.28)" : "none"
                }}>
                  Barre
                </button>
              </div>
            </div>
          </div>

          {/* 4 KPI cards */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            {kpis.map((k, i) => {
              const THEME = [
                { grad:"#FFF7ED", border:"#FED7AA", shadow:"rgba(234,88,12,0.10)", val:"#EA580C" },
                { grad:"#EFF6FF", border:"#BFDBFE", shadow:"rgba(37,99,235,0.10)", val:"#2563EB" },
                { grad:"#F0FDF4", border:"#BBF7D0", shadow:"rgba(22,163,74,0.10)", val:"#16A34A" },
                { grad:"#FAF5FF", border:"#E9D5FF", shadow:"rgba(124,58,237,0.10)", val:"#7C3AED" },
              ][i % 4];
              return (
              <div key={i} style={{
                background: `linear-gradient(180deg, ${THEME.grad} 0%, #fff 55%)`,
                borderRadius:"14px", padding:"18px 20px",
                border: `1px solid ${THEME.border}`,
                boxShadow: `0 3px 12px ${THEME.shadow}`,
              }}>
                <div style={{ fontSize:"12px", color:"#6B7280", fontWeight:600, marginBottom:"6px" }}>{k.label}</div>
                <div style={{ fontSize:"26px", fontWeight:800, color: THEME.val }}>{k.val}</div>
                <div style={{ fontSize:"12px", fontWeight:700, marginTop:"4px",
                  color: k.up === true ? "hsl(145,63%,42%)" : k.up === false ? "#EF4444" : "#6B7280",
                  display:"flex", alignItems:"center", gap:"3px"
                }}>
                  {k.up === true  && <TrendingUp   style={{ width:"13px", height:"13px" }} />}
                  {k.up === false && <TrendingDown  style={{ width:"13px", height:"13px" }} />}
                  {k.up === null  && <Minus         style={{ width:"13px", height:"13px" }} />}
                  {k.trend}
                </div>
              </div>
              );
            })}
          </div>

          {/* Graphique principal */}
          <div style={{ background:"linear-gradient(180deg,#F0FDF4 0%,#fff 20%)", borderRadius:"14px", padding:"20px 24px", border:"1px solid #BBF7D0", boxShadow:"0 4px 14px rgba(22,163,74,0.08)" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"16px" }}>
              <div>
                <h3 style={{ fontSize:"16px", fontWeight:700, color:"#15803D", margin:0 }}>
                  Evolution temporelle — {capteurSel.label}
                </h3>
                <p className="hidden lg:block" style={{ fontSize:"13px", color:"#6B7280", marginTop:"3px" }}>
                  Valeur en {capteurSel.unite} · seuils vigilance et critique affiches
                </p>
              </div>
              <div style={{ display:"flex", gap:"16px", fontSize:"12px", fontWeight:700 }}>
                <span style={{ color:"hsl(145,63%,42%)" }}>● Mesure</span>
                <span style={{ color:"#F59E0B" }}>- - Vigilance</span>
                <span style={{ color:"#EF4444" }}>- - Critique</span>
              </div>
            </div>
            <div style={{ height:"280px" }}>
              <ResponsiveContainer width="100%" height="100%">
                {vue === "courbe" ? (
                  <AreaChart data={mainSeries} margin={{ top: 4, right: 8, left: -12, bottom: 4 }}>
                    <defs>
                      <linearGradient id="gradMain" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="hsl(145,63%,42%)" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="hsl(145,63%,42%)" stopOpacity={0}    />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                    <XAxis dataKey="time" tick={{ fontSize:10 }} stroke="#D1D5DB" interval={Math.floor(nPoints/4)} minTickGap={40} />
                    <YAxis tick={{ fontSize:11 }} stroke="#D1D5DB" width={42} />
                    <Tooltip contentStyle={{ borderRadius:"10px", fontSize:"13px" }} />
                    {capteurSel.vig > 0 && (
                      <ReferenceLine y={capteurSel.vig} stroke="#F59E0B" strokeDasharray="6 3" label={{ value:"Vigilance", position:"right", fontSize:10, fill:"#F59E0B" }} />
                    )}
                    {capteurSel.crit > 0 && (
                      <ReferenceLine y={capteurSel.crit} stroke="#EF4444" strokeDasharray="6 3" label={{ value:"Critique", position:"right", fontSize:10, fill:"#EF4444" }} />
                    )}
                    <Area type="monotone" dataKey={capteurSel.label}
                      stroke="hsl(145,63%,42%)" fill="url(#gradMain)" strokeWidth={2.5} dot={false} />
                  </AreaChart>
                ) : (
                  <BarChart data={mainSeries.filter((_, i) => i % 4 === 0)} margin={{ top: 4, right: 8, left: -12, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                    <XAxis dataKey="time" tick={{ fontSize:10 }} stroke="#D1D5DB" interval="preserveStartEnd" minTickGap={40} />
                    <YAxis tick={{ fontSize:11 }} stroke="#D1D5DB" width={38} />
                    <Tooltip contentStyle={{ borderRadius:"10px", fontSize:"13px" }} />
                    <Bar dataKey={capteurSel.label} fill="hsl(145,63%,42%)" radius={[4,4,0,0]} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* 2 graphiques cote a cote */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Temp + Hum */}
            <div style={{ background:"linear-gradient(180deg,#FFF7ED 0%,#fff 20%)", borderRadius:"14px", padding:"20px 24px", border:"1px solid #FED7AA", boxShadow:"0 4px 14px rgba(234,88,12,0.08)" }}>
              <h3 style={{ fontSize:"15px", fontWeight:700, color:"#C2410C", margin:"0 0 3px" }}>Temperature & Humidite</h3>
              <p style={{ fontSize:"12px", color:"#6B7280", marginBottom:"14px" }}>Sur {periode}</p>
              <div style={{ height:"200px" }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={tempHumSeries} margin={{ top: 4, right: 8, left: -12, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                    <XAxis dataKey="time" tick={{ fontSize:9 }} stroke="#D1D5DB" interval={6} />
                    <YAxis tick={{ fontSize:10 }} stroke="#D1D5DB" width={32} />
                    <Tooltip contentStyle={{ borderRadius:"10px", fontSize:"12px" }} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize:"12px" }} />
                    <Line type="monotone" dataKey="temp" stroke="hsl(145,63%,42%)" strokeWidth={2} dot={false} name="Temperature (°C)" />
                    <Line type="monotone" dataKey="hum"  stroke="#3B82F6"           strokeWidth={2} dot={false} name="Humidite (%)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* CH4 + MQ135 */}
            <div style={{ background:"linear-gradient(180deg,#FAF5FF 0%,#fff 20%)", borderRadius:"14px", padding:"20px 24px", border:"1px solid #E9D5FF", boxShadow:"0 4px 14px rgba(124,58,237,0.08)" }}>
              <h3 style={{ fontSize:"15px", fontWeight:700, color:"#6D28D9", margin:"0 0 3px" }}>CH4 + MQ135</h3>
              <p style={{ fontSize:"12px", color:"#6B7280", marginBottom:"14px" }}>Barres groupees · {periode}</p>
              <div style={{ height:"200px" }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={gazSeries} margin={{ top: 4, right: 8, left: -12, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                    <XAxis dataKey="time" tick={{ fontSize:10 }} stroke="#D1D5DB" />
                    <YAxis tick={{ fontSize:10 }} stroke="#D1D5DB" width={32} />
                    <Tooltip contentStyle={{ borderRadius:"10px", fontSize:"12px" }} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize:"12px" }} />
                    <Bar dataKey="ch4"   fill="hsl(145,63%,42%)" radius={[3,3,0,0]} name="CH4 (ppm)" />
                    <Bar dataKey="mq135" fill="#F59E0B"           radius={[3,3,0,0]} name="MQ135 (ADC)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Tableau evenements */}
          <div className="p-4 lg:p-6" style={{ background:"#fff", borderRadius:"14px", border:"1px solid #E5E7EB" }}>
            <div style={{ marginBottom:"16px" }}>
              <h3 style={{ fontSize:"16px", fontWeight:700, color:"#111827", margin:0 }}>Evenements & Alertes sur la periode</h3>
              <p style={{ fontSize:"13px", color:"#6B7280", marginTop:"3px" }}>{events.length} evenements enregistres</p>
            </div>

            {/* ── DESKTOP : tableau ── */}
            <table className="hidden lg:table" style={{ width:"100%", borderCollapse:"collapse" }}>
              <thead>
                <tr style={{ borderBottom:"2px solid #F3F4F6" }}>
                  {["DATE / HEURE","CAPTEUR","VALEUR","NIVEAU"].map(h => (
                    <th key={h} style={{ padding:"10px 12px", textAlign:"left", fontSize:"11px", fontWeight:800, color:"#9CA3AF", textTransform:"uppercase", letterSpacing:"0.06em" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {events.map((e, i) => (
                  <tr key={i} style={{ borderBottom:"1px solid #F9FAFB" }}
                    onMouseEnter={el => (el.currentTarget.style.background="#F9FAFB")}
                    onMouseLeave={el => (el.currentTarget.style.background="transparent")}>
                    <td style={{ padding:"13px 12px", fontSize:"13px", fontWeight:700, color:"#374151" }}>{e.date}</td>
                    <td style={{ padding:"13px 12px", fontSize:"13px", color:"hsl(145,63%,42%)", fontWeight:600 }}>{e.capteur}</td>
                    <td style={{ padding:"13px 12px", fontSize:"13px", fontWeight:700, color:"#111827" }}>{e.valeur}</td>
                    <td style={{ padding:"13px 12px" }}><NiveauBadge niveau={e.niveau} /></td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* ── MOBILE : cards empilees ── */}
            <div className="flex lg:hidden flex-col" style={{ gap:"10px" }}>
              {events.map((e, i) => (
                <div key={i} style={{
                  border:"1px solid #F3F4F6", borderRadius:"10px", padding:"12px",
                  display:"flex", flexDirection:"column", gap:"6px"
                }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <span style={{ fontSize:"12px", fontWeight:700, color:"#9CA3AF" }}>{e.date}</span>
                    <NiveauBadge niveau={e.niveau} />
                  </div>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", gap:"8px" }}>
                    <span style={{ fontSize:"14px", fontWeight:600, color:"hsl(145,63%,42%)" }}>{e.capteur}</span>
                    <span style={{ fontSize:"15px", fontWeight:800, color:"#111827", whiteSpace:"nowrap" }}>{e.valeur}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Boutons export */}
          <div style={{ display:"flex", gap:"12px", paddingBottom:"8px" }}>
            <button style={{
              display:"flex", alignItems:"center", gap:"8px",
              background:"linear-gradient(90deg,#22C55E,#15803D)", color:"#fff",
              border:"none", borderRadius:"100px", padding:"12px 24px",
              fontSize:"14px", fontWeight:700, cursor:"pointer",
              boxShadow:"0 6px 16px rgba(21,128,61,0.3)"
            }}>
              <Download style={{ width:"16px", height:"16px" }} /> Exporter CSV
            </button>
            <button style={{
              display:"flex", alignItems:"center", gap:"8px",
              background:"#fff", color:"#374151",
              border:"1.5px solid #E5E7EB", borderRadius:"100px", padding:"12px 24px",
              fontSize:"14px", fontWeight:700, cursor:"pointer"
            }}>
              <FileText style={{ width:"16px", height:"16px" }} /> Rapport PDF
            </button>
          </div>

        </main>
        <footer className="px-6 py-3 border-t border-border bg-card text-xs text-muted-foreground">
          BioEnerflow 2026
        </footer>
      </div>
    </div>
  );
};

export default Analytics;
