import AppSidebar from "@/components/AppSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import AlertsSection from "@/components/AlertsSection";
import { useState, useEffect } from "react";
import { ChevronDown, ArrowDown, ArrowRight, ArrowUp } from "lucide-react";
import { fetchCapteurs, getValeur } from "@/lib/bioenerflow-api";

const SECTIONS = [
  "Conditions ambiantes externes",
  "Conditions ambiantes internes",
  "Qualite biogaz",
  "Qualite engrais",
];

const ALL_CONFIGS = [
  { label: "Temperature air",  code: "BIOENER_TEMP",         unite: "°C",   min: 0,   max: 60,    crit:[45,60],      vig:[35,45],    ok:[0,35]      },
  { label: "Humidite",         code: "BIOENER_HUM",          unite: "%",    min: 0,   max: 100,   crit:[95,100],     vig:[85,95],    ok:[0,85]      },
  { label: "Pression atm.",    code: "BIOENER_ATMOS",        unite: "hPa",  min: 950, max: 1050,  crit:[0,970],      vig:[970,990],  ok:[990,1050]  },
  { label: "Luminosite",       code: "BIOENER_LUM",          unite: "lux",  min: 0,   max: 1000,  crit:[0,0],        vig:[0,10],     ok:[10,1000]   },
  { label: "UV",               code: "BIOENER_UV",           unite: "idx",  min: 0,   max: 11,    crit:[8,11],       vig:[5,8],      ok:[0,5]       },
  { label: "Altitude",         code: "BIOENER_ELEVATION",    unite: "m",    min: 0,   max: 100,   crit:[0,0],        vig:[0,5],      ok:[5,100]     },
  { label: "Temp digesteur",   code: "BIOENER_TEMP_IN",      unite: "°C",   min: 0,   max: 60,    crit:[55,60],      vig:[45,55],    ok:[25,45]     },
  { label: "pH substrat",      code: "BIOENER_PH",           unite: "pH",   min: 0,   max: 14,    crit:[0,6],        vig:[6,6.5],    ok:[6.5,7.5]   },
  { label: "Pression biogaz",  code: "BIOENER_PRESSION_KPA", unite: "kPa",  min: 0,   max: 300,   crit:[200,300],    vig:[150,200],  ok:[0,150]     },
  { label: "CH4 ppm",          code: "BIOENER_CH4_PPM",      unite: "ppm",  min: 0,   max: 10000, crit:[8000,10000], vig:[5000,8000],ok:[0,5000]    },
  { label: "CH4 brut",         code: "BIOENER_CH4_RAW",      unite: "ADC",  min: 0,   max: 4095,  crit:[3500,4095],  vig:[2500,3500],ok:[0,2500]    },
  { label: "MQ135 Air",        code: "BIOENER_MQ135",        unite: "ADC",  min: 0,   max: 4095,  crit:[800,4095],   vig:[400,800],  ok:[0,400]     },
  { label: "Azote N",          code: "BIOENER_NPK_N",        unite: "mg/kg",min: 0,   max: 500,   crit:[0,0],        vig:[0,10],     ok:[10,500]    },
  { label: "Phosphore P",      code: "BIOENER_NPK_P",        unite: "mg/kg",min: 0,   max: 500,   crit:[0,0],        vig:[0,10],     ok:[10,500]    },
  { label: "Potassium K",      code: "BIOENER_NPK_K",        unite: "mg/kg",min: 0,   max: 500,   crit:[0,0],        vig:[0,10],     ok:[10,500]    },
];

const SECTION_CODES: Record<string, string[]> = {
  "Conditions ambiantes externes": ["BIOENER_TEMP","BIOENER_HUM","BIOENER_ATMOS","BIOENER_LUM","BIOENER_UV","BIOENER_ELEVATION"],
  "Conditions ambiantes internes": ["BIOENER_TEMP_IN","BIOENER_PH","BIOENER_PRESSION_KPA"],
  "Qualite biogaz":                ["BIOENER_CH4_PPM","BIOENER_CH4_RAW","BIOENER_MQ135"],
  "Qualite engrais":               ["BIOENER_NPK_N","BIOENER_NPK_P","BIOENER_NPK_K"],
};

type Cfg = typeof ALL_CONFIGS[0];
type Niv = "critique" | "vigilance" | "normal";

function getNiveau(val: number, cfg: Cfg): Niv {
  if (cfg.crit[0] !== cfg.crit[1] && val >= cfg.crit[0] && val <= cfg.crit[1]) return "critique";
  if (cfg.vig[0]  !== cfg.vig[1]  && val >= cfg.vig[0]  && val <= cfg.vig[1])  return "vigilance";
  return "normal";
}

// Calcul du taux de risque en % selon le niveau d'alerte
function getRiskPct(val: number, cfg: Cfg, niv: Niv): number {
  const range = cfg.max - cfg.min || 1;
  const rawPct = Math.min(100, Math.max(0, ((val - cfg.min) / range) * 100));

  if (niv === "critique") {
    // Dans la zone critique : risque entre 85% et 100%
    const critRange = cfg.crit[1] - cfg.crit[0] || 1;
    const pos = Math.min(1, Math.max(0, (val - cfg.crit[0]) / critRange));
    return Math.round(85 + pos * 15);
  }
  if (niv === "vigilance") {
    // Dans la zone vigilance : risque entre 50% et 84%
    const vigRange = cfg.vig[1] - cfg.vig[0] || 1;
    const pos = Math.min(1, Math.max(0, (val - cfg.vig[0]) / vigRange));
    return Math.round(50 + pos * 34);
  }
  // Normal : risque entre 0% et 49%
  return Math.round(rawPct * 0.49);
}

// Jauge horizontale — affiche le TAUX DE RISQUE en %
function HGauge({ val, cfg, niv }: { val: number; cfg: Cfg; niv: Niv }) {
  const riskPct = getRiskPct(val, cfg, niv);

  const COLORS = {
    critique:  { bg: "#FEF2F2", bar: "#EF4444", text: "#B91C1C", badge: "#FEE2E2", label: "Critique"  },
    vigilance: { bg: "#FFFBEB", bar: "#F59E0B", text: "#B45309", badge: "#FEF3C7", label: "Vigilance" },
    normal:    { bg: "#F0FDF4", bar: "#22C55E", text: "#15803D", badge: "#DCFCE7", label: "Normal"    },
  };
  const C = COLORS[niv];
  const Arrow = niv === "critique" ? ArrowUp : niv === "vigilance" ? ArrowRight : ArrowDown;
  const isNC = val === 0 && (cfg.code.includes("NPK") || cfg.code.includes("PH"));

  return (
    <div style={{
      background: C.bg, borderRadius: "14px", padding: "18px 20px",
      border: `1.5px solid ${C.bar}33`,
    }}>
      {/* Titre + badge */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
        <span style={{ fontSize: "13px", fontWeight: 700, color: "#374151" }}>{cfg.label}</span>
        <span style={{
          display: "flex", alignItems: "center", gap: "4px",
          fontSize: "11px", fontWeight: 800, color: C.text,
          background: C.badge, borderRadius: "100px",
          padding: "3px 10px", border: `1px solid ${C.bar}55`
        }}>
          <Arrow style={{ width: "11px", height: "11px" }} />
          {C.label}
        </span>
      </div>

      {/* Taux de risque en gros + valeur brute en petit */}
      <div style={{ display: "flex", alignItems: "baseline", gap: "10px", marginBottom: "10px" }}>
        <div style={{ fontSize: "28px", fontWeight: 800, color: C.text }}>
          {isNC ? "N/C" : `${riskPct}%`}
        </div>
        {!isNC && (
          <div style={{ fontSize: "12px", color: "#9CA3AF", fontWeight: 600 }}>
            risque · {val} {cfg.unite}
          </div>
        )}
      </div>

      {/* Barre tricolore fixe : vert → orange → rouge */}
      <div style={{ position: "relative", marginBottom: "6px" }}>
        {/* Fond tricolore */}
        <div style={{ display: "flex", height: "10px", borderRadius: "6px", overflow: "hidden" }}>
          <div style={{ flex: 49, background: "#22C55E" }} />
          <div style={{ flex: 35, background: "#F59E0B" }} />
          <div style={{ flex: 16, background: "#EF4444" }} />
        </div>
        {/* Curseur position */}
        <div style={{
          position: "absolute", top: "-3px",
          left: `calc(${riskPct}% - 8px)`,
          width: "16px", height: "16px",
          borderRadius: "50%", background: C.bar,
          border: "2px solid #fff",
          boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
          transition: "left 0.5s ease"
        }} />
      </div>

      {/* Labels */}
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", color: "#9CA3AF", marginTop: "8px" }}>
        <span style={{ color: "#15803D", fontWeight: 700 }}>Sûr</span>
        <span style={{ color: "#B45309", fontWeight: 700 }}>Vigilance</span>
        <span style={{ color: "#B91C1C", fontWeight: 700 }}>Critique</span>
      </div>
    </div>
  );
}

const Alertes = () => {
  const [capteurs, setCapteurs] = useState<any[]>([]);
  const [section, setSection] = useState(SECTIONS[0]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const load = async () => {
      try { setCapteurs(await fetchCapteurs()); } catch {}
    };
    load();
    const id = setInterval(load, 10000);
    return () => clearInterval(id);
  }, []);

  // Compteurs sur TOUS les capteurs
  const counts = ALL_CONFIGS.reduce(
    (acc, cfg) => {
      const n = getNiveau(getValeur(capteurs, cfg.code), cfg);
      acc[n]++;
      return acc;
    },
    { critique: 0, vigilance: 0, normal: 0 } as Record<Niv, number>
  );

  const configs = ALL_CONFIGS.filter(c => (SECTION_CODES[section] ?? []).includes(c.code));

  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardHeader />
        <main className="flex-1 p-6 space-y-6 overflow-auto">

          {/* Header + compteurs temps reel — cache sur mobile */}
          <div className="hidden lg:flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-foreground">Journal des Alertes</h2>
              <p className="text-sm text-muted-foreground mt-1">{ALL_CONFIGS.length} capteurs surveilles</p>
            </div>
            <div className="flex gap-3">
              <div className="rounded-xl px-5 py-3 bg-red-50 border-2 border-red-200 text-center min-w-[80px]">
                <div className="text-2xl font-bold text-red-600">{counts.critique}</div>
                <div className="text-xs text-red-500 font-semibold mt-1">Critiques</div>
              </div>
              <div className="rounded-xl px-5 py-3 bg-yellow-50 border-2 border-yellow-200 text-center min-w-[80px]">
                <div className="text-2xl font-bold text-yellow-600">{counts.vigilance}</div>
                <div className="text-xs text-yellow-500 font-semibold mt-1">Vigilance</div>
              </div>
              <div className="rounded-xl px-5 py-3 bg-green-50 border-2 border-green-200 text-center min-w-[80px]">
                <div className="text-2xl font-bold text-green-600">{counts.normal}</div>
                <div className="text-xs text-green-500 font-semibold mt-1">Normal</div>
              </div>
            </div>
          </div>

          <AlertsSection />

          {/* Jauges horizontales */}
          <div className="bg-white rounded-xl border border-border shadow-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-semibold text-foreground">Jauges capteurs — {section}</h3>
              <div style={{ position: "relative" }}>
                <button onClick={() => setOpen(o => !o)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:opacity-90">
                  {section} <ChevronDown className="w-4 h-4" />
                </button>
                {open && (
                  <div style={{
                    position: "absolute", right: 0, top: "calc(100% + 6px)",
                    background: "#fff", border: "1px solid #E2E8E3",
                    borderRadius: "10px", boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
                    zIndex: 50, minWidth: "280px", overflow: "hidden"
                  }}>
                    {SECTIONS.map(s => (
                      <div key={s} onClick={() => { setSection(s); setOpen(false); }}
                        style={{
                          padding: "11px 16px", fontSize: "13px", fontWeight: 600, cursor: "pointer",
                          background: s === section ? "hsl(145,63%,95%)" : "#fff",
                          color: s === section ? "hsl(145,63%,30%)" : "#12211B",
                        }}>{s}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {configs.map(cfg => {
                const val = getValeur(capteurs, cfg.code);
                const niv = getNiveau(val, cfg);
                return <HGauge key={cfg.code} val={val} cfg={cfg} niv={niv} />;
              })}
            </div>
          </div>

        </main>
        <footer className="px-6 py-3 border-t border-border bg-card text-xs text-muted-foreground">
          BioEnerflow 2026
        </footer>
      </div>
    </div>
  );
};

export default Alertes;
