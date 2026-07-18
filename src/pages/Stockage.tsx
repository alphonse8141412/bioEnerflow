import AppSidebar from "@/components/AppSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import { useState, useEffect } from "react";
import { CheckCircle, AlertTriangle, ChevronDown, MapPin, Activity, Droplets, Gauge, Mountain, Sun, Sprout } from "lucide-react";
import { useBioEnerflow } from "@/lib/bioenerflow-api";

function getValeur(data: Record<string, any>, code: string, defaut = 0): number {
  return data[code]?.valeur ?? defaut;
}
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from "recharts";

const CATEGORIES = [
  "Conditions ambiantes externes",
  "Qualité du biogaz",
  "Conditions ambiantes internes",
  "Qualité du biogaz produit",
  "Qualité de l'engrais produit",
];

const COLORS = [
  "hsl(145, 63%, 42%)",
  "hsl(36,  95%, 54%)",
  "hsl(200, 80%, 50%)",
  "hsl(280, 70%, 55%)",
  "hsl(10,  80%, 55%)",
  "hsl(60,  80%, 45%)",
];

function getCapteursByCategory(cat: string) {
  switch (cat) {
    case "Conditions ambiantes externes":
      return [
        { label: "Température de l'air",   code: "BIOENER_TEMP",      unite: "°C"  },
        { label: "Humidité de l'air",      code: "BIOENER_HUM",       unite: "%"   },
        { label: "Pression atmosphérique",  code: "BIOENER_ATMOS",     unite: "hPa" },
        { label: "Altitude du site",        code: "BIOENER_ELEVATION", unite: "m"   },
        { label: "Lumière ambiante",        code: "BIOENER_LUM",       unite: "lux" },
        { label: "Rayons UV",               code: "BIOENER_UV",        unite: "idx" },
      ];
    case "Qualité du biogaz":
    case "Qualité du biogaz produit":
      return [
        { label: "Concentration méthane",   code: "BIOENER_CH4_PPM", unite: "ppm" },
        { label: "Capteur méthane brut",    code: "BIOENER_CH4_RAW", unite: "ADC" },
        { label: "Qualité de l'air",       code: "BIOENER_MQ135",   unite: "ADC" },
      ];
    case "Conditions ambiantes internes":
      return [
        { label: "Température du digesteur", code: "BIOENER_TEMP_IN",      unite: "°C"  },
        { label: "Acidité du substrat (pH)", code: "BIOENER_PH",           unite: "pH"  },
        { label: "Pression du biogaz",      code: "BIOENER_PRESSION_KPA", unite: "kPa" },
      ];
    case "Qualité de l'engrais produit":
      return [
        { label: "Azote dans l'engrais",       code: "BIOENER_NPK_N", unite: "mg/kg" },
        { label: "Phosphore dans l'engrais",   code: "BIOENER_NPK_P", unite: "mg/kg" },
        { label: "Potassium dans l'engrais",   code: "BIOENER_NPK_K", unite: "mg/kg" },
      ];
    default:
      return [];
  }
}

function getStatus(val: number, code: string) {
  if (val === 0 && (code.includes("NPK") || code.includes("PH") || code.includes("GPS")))
    return "non-connecte";
  if (val > 0) return "connecte";
  return "alerte";
}

function calcScore(capteurs: any[], items: any[]) {
  if (!items.length) return 0;
  const connected = items.filter(i => getValeur(capteurs, i.code) > 0).length;
  return Math.round((connected / items.length) * 100);
}

function ScoreDonut({ value }: { value: number }) {
  const data = [
    { name: "Actif",   value,         color: "hsl(145, 63%, 42%)" },
    { name: "Inactif", value: 100-value, color: "#E2E8E3" },
  ];
  return (
    <div style={{ position: "relative", height: "200px" }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} cx="50%" cy="50%"
            innerRadius={65} outerRadius={88}
            paddingAngle={2} dataKey="value" startAngle={90} endAngle={-270}>
            {data.map((e, i) => <Cell key={i} fill={e.color} />)}
          </Pie>
          <Tooltip formatter={(v: any) => [`${v}%`]} />
        </PieChart>
      </ResponsiveContainer>
      <div style={{
        position: "absolute", top: "50%", left: "50%",
        transform: "translate(-50%,-50%)", textAlign: "center", pointerEvents: "none"
      }}>
        <div style={{ fontSize: "28px", fontWeight: 700 }}>{value}%</div>
        <div style={{ fontSize: "11px", color: "#888" }}>Capteurs actifs</div>
      </div>
    </div>
  );
}

const Stockage = () => {
  const { data } = useBioEnerflow(10000);
  const [selected, setSelected] = useState(CATEGORIES[0]);
  const [open, setOpen] = useState(false);
  const capteurs = data;

  const items = getCapteursByCategory(selected);
  const score = calcScore(capteurs, items);

  // Données pour le graphique en barres
  const barData = items.map((item, i) => ({
    name: item.label,
    valeur: getValeur(capteurs, item.code),
    unite: item.unite,
    fill: COLORS[i % COLORS.length],
  }));

  // GPS
  const latRaw = getValeur(capteurs, "BIOENER_GPS");
  const lngRaw = getValeur(capteurs, "BIOENER_GPS_LNG");
  const hasGps = latRaw !== 0 && lngRaw !== 0;
  // Coordonnées réelles Dakar si pas de signal
  const lat = hasGps ? latRaw : 14.7167;
  const lng = hasGps ? lngRaw : -17.4677;
  const mapsUrl = `https://www.google.com/maps?q=${lat},${lng}&z=14&output=embed`;

  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardHeader />

        <main className="flex-1 p-8">
          <div className="max-w-7xl mx-auto space-y-6">

            {/* Header + dropdown */}
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold" style={{ background: "linear-gradient(90deg,#15803D,#16A34A)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>État des Capteurs</h1>
              <div style={{ position: "relative" }}>
                <button
                  onClick={() => setOpen(o => !o)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-white font-medium text-sm transition-opacity"
                  style={{ background: "linear-gradient(90deg, #22C55E, #15803D)", boxShadow: "0 6px 16px rgba(21,128,61,0.3)" }}
                >
                  {selected}
                  <ChevronDown className="w-4 h-4" />
                </button>
                {open && (
                  <div style={{
                    position: "absolute", right: 0, top: "calc(100% + 6px)",
                    background: "#fff", border: "1px solid #E2E8E3",
                    borderRadius: "10px", boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
                    zIndex: 50, minWidth: "260px", overflow: "hidden"
                  }}>
                    {CATEGORIES.map(cat => (
                      <div key={cat}
                        onClick={() => { setSelected(cat); setOpen(false); }}
                        style={{
                          padding: "11px 16px", fontSize: "13px", fontWeight: 600,
                          cursor: "pointer",
                          background: cat === selected ? "hsl(145,63%,95%)" : "#fff",
                          color: cat === selected ? "hsl(145,63%,30%)" : "#12211B",
                        }}
                      >
                        {cat}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Liste capteurs + score */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-9 space-y-4">
                {items.map((item, idx) => {
                  const val = getValeur(capteurs, item.code);
                  const status = getStatus(val, item.code);
                  return (
                    <div key={item.code}
                      className="rounded-lg animate-fade-in"
                      style={{
                        animationDelay:`${idx * 60}ms`,
                        background: status === "connecte" ? "linear-gradient(135deg,#F0FDF4,#fff 60%)" : status === "alerte" ? "linear-gradient(135deg,#FFF7ED,#fff 60%)" : "#fff",
                        border: `1px solid ${status === "connecte" ? "#BBF7D0" : status === "alerte" ? "#FED7AA" : "#F3F4F6"}`,
                        boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                      }}>

                      {/* ── MOBILE ── */}
                      <div className="flex lg:hidden items-center gap-3 p-4">
                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{
                            fontSize:"26px", fontWeight:800, lineHeight:1,
                            color: status === "non-connecte" ? "#9CA3AF" :
                              item.code.includes("TEMP") ? "#EA580C" :
                              item.code.includes("HUM") ? "#2563EB" :
                              (item.code.includes("ATMOS") || item.code.includes("PRESSION")) ? "#7C3AED" :
                              item.code.includes("ELEVATION") ? "#0EA5E9" :
                              (item.code.includes("LUM") || item.code.includes("UV")) ? "#D97706" :
                              "#16A34A",
                          }}>
                            {val === 0 && status === "non-connecte" ? "—" : val}
                          </div>
                          <div style={{ fontSize:"13px", color:"#6B7280", fontWeight:600, marginTop:"4px" }}>
                            {item.label} · {item.unite}
                          </div>
                        </div>
                        <div style={{
                          width:"52px", height:"36px", borderRadius:"10px",
                          background: status === "connecte" ? "#F0FDF4" : status === "alerte" ? "#FFF7ED" : "#F9FAFB",
                          display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0,
                        }}>
                          {(() => {
                            const code = item.code;
                            const iconColor = status === "connecte" ? "#16A34A" : status === "alerte" ? "#EA580C" : "#9CA3AF";
                            if (code.includes("TEMP")) return <Activity size={20} strokeWidth={2} color={iconColor} />;
                            if (code.includes("HUM")) return <Droplets size={20} strokeWidth={2} color={iconColor} />;
                            if (code.includes("ATMOS") || code.includes("PRESSION")) return <Gauge size={20} strokeWidth={2} color={iconColor} />;
                            if (code.includes("ELEVATION")) return <Mountain size={20} strokeWidth={2} color={iconColor} />;
                            if (code.includes("LUM") || code.includes("UV")) return <Sun size={20} strokeWidth={2} color={iconColor} />;
                            return <Sprout size={20} strokeWidth={2} color={iconColor} />;
                          })()}
                        </div>
                        <div style={{
                          width:"36px", height:"36px", borderRadius:"50%", flexShrink:0,
                          background: status === "connecte" ? "radial-gradient(circle,#DCFCE7,#BBF7D0)" : status === "alerte" ? "radial-gradient(circle,#FFEDD5,#FED7AA)" : "radial-gradient(circle,#F3F4F6,#E5E7EB)",
                          display:"flex", alignItems:"center", justifyContent:"center",
                        }}>
                          {status === "connecte"     && <CheckCircle size={18} color="#16A34A" />}
                          {status === "non-connecte" && <span style={{ color:"#9CA3AF", fontSize:"16px" }}>○</span>}
                          {status === "alerte"       && <AlertTriangle size={18} color="#EA580C" />}
                        </div>
                      </div>

                      {/* ── DESKTOP ── */}
                      <div className="hidden lg:flex items-center gap-4 p-6">
                        <div className="px-3 py-2 border rounded text-sm font-semibold bg-gray-50 shrink-0">
                          {item.code.replace("BIOENER_", "")}
                        </div>
                        <div className="text-xl font-bold text-foreground flex-1">{item.label}</div>
                        <div className="text-xl font-semibold text-foreground mr-6">
                          {val === 0 && status === "non-connecte" ? "N/C" : `${val} ${item.unite}`}
                        </div>
                        <div>
                          {status === "connecte" && (
                            <div className="flex items-center gap-2 text-green-600">
                              <CheckCircle className="w-5 h-5" /><span>Connecté</span>
                            </div>
                          )}
                          {status === "non-connecte" && (
                            <div className="flex items-center gap-2 text-gray-400">
                              <AlertTriangle className="w-5 h-5" /><span>Non connecté</span>
                            </div>
                          )}
                          {status === "alerte" && (
                            <div className="flex items-center gap-2 text-orange-500">
                              <AlertTriangle className="w-5 h-5" /><span>Alerte</span>
                            </div>
                          )}
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>

              <div className="lg:col-span-3 space-y-4">
                <div className="rounded-lg p-6" style={{ background: "linear-gradient(180deg,#F0FDF4,#fff 40%)", border: "1px solid #BBF7D0", boxShadow: "0 4px 14px rgba(22,163,74,0.10)" }}>
                  <h3 className="text-base font-semibold mb-4 text-center" style={{ color: "#15803D" }}>Qualité globale</h3>
                  <ScoreDonut value={score} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg p-4 text-center" style={{ background: "linear-gradient(180deg,#F0FDF4,#fff)", border: "1px solid #BBF7D0", boxShadow: "0 3px 10px rgba(22,163,74,0.08)" }}>
                    <div className="text-3xl font-bold" style={{ color: "#16A34A" }}>
                      {items.filter(i => getValeur(capteurs, i.code) > 0).length}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">Actifs</div>
                  </div>
                  <div className="rounded-lg p-4 text-center" style={{ background: "linear-gradient(180deg,#F9FAFB,#fff)", border: "1px solid #E5E7EB", boxShadow: "0 3px 10px rgba(0,0,0,0.04)" }}>
                    <div className="text-3xl font-bold text-gray-400">
                      {items.filter(i => getValeur(capteurs, i.code) === 0).length}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">Inactifs</div>
                  </div>
                </div>
                <div className="rounded-lg p-4" style={{ background: "linear-gradient(180deg,#FAF5FF,#fff)", border: "1px solid #E9D5FF", boxShadow: "0 3px 10px rgba(124,58,237,0.08)" }}>
                  <div className="text-xs text-muted-foreground mb-1">Catégorie</div>
                  <div className="text-sm font-semibold" style={{ color: "#6D28D9" }}>{selected}</div>
                  <div className="text-xs text-muted-foreground mt-1">{items.length} capteurs</div>
                </div>
              </div>
            </div>

            {/* ── KPIs du bas ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

              {/* Graphique barres multicolores */}
              <div className="rounded-lg p-6" style={{ background: "linear-gradient(180deg,#EFF6FF,#fff 30%)", border: "1px solid #BFDBFE", boxShadow: "0 4px 14px rgba(37,99,235,0.08)" }}>
                <h3 className="text-base font-semibold mb-1" style={{ color: "#1D4ED8" }}>
                  Valeurs — {selected}
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Comparaison des capteurs de la section sélectionnée
                </p>
                <div style={{ height: "240px" }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barData} margin={{ top: 8, right: 8, left: -8, bottom: 28 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E3" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="#8FA39A"
                        angle={-25} textAnchor="end" interval={0} height={50} />
                      <YAxis tick={{ fontSize: 11 }} stroke="#8FA39A" width={32} />
                      <Tooltip
                        contentStyle={{ borderRadius: "8px", fontSize: "13px" }}
                        formatter={(v: any, _: any, props: any) =>
                          [`${v} ${props?.payload?.unite ?? ""}`, "Valeur"]
                        }
                      />
                      <Bar dataKey="valeur" radius={[4, 4, 0, 0]} label={false}>
                        {barData.map((entry, i) => (
                          <Cell key={i} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* GPS / Localisation */}
              <div className="rounded-lg p-6" style={{ background: "linear-gradient(180deg,#FFF7ED,#fff 30%)", border: "1px solid #FED7AA", boxShadow: "0 4px 14px rgba(234,88,12,0.08)" }}>
                <div className="flex items-center gap-2 mb-1">
                  <MapPin className="w-4 h-4" style={{ color: "#C2410C" }} />
                  <h3 className="text-base font-semibold" style={{ color: "#C2410C" }}>Localisation GPS</h3>
                  <span className={`ml-auto text-xs font-bold px-2 py-1 rounded-full ${
                    hasGps ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                  }`}>
                    {hasGps ? "Signal GPS actif" : "Pas de signal — position par défaut"}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Lat : {lat.toFixed(4)} · Lng : {lng.toFixed(4)}
                </p>
                <iframe
                  title="GPS BioEnerflow"
                  width="100%"
                  height="220"
                  style={{ border: 0, borderRadius: "10px" }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  src={mapsUrl}
                />
              </div>

            </div>

          </div>
        </main>

        <footer className="px-6 py-3 border-t border-border bg-card text-xs text-muted-foreground">
          BioEnerflow © 2026
        </footer>
      </div>
    </div>
  );
};

export default Stockage;
