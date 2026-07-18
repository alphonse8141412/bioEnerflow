import { AlertCircle, AlertTriangle, CheckCircle, Bell } from "lucide-react";
import { useBioEnerflow } from "@/lib/bioenerflow-api";
import { useNavigate } from "react-router-dom";

const ALL_CONFIGS = [
  { code: "BIOENER_TEMP",         crit:[45,60],      vig:[35,45]    },
  { code: "BIOENER_HUM",          crit:[95,100],     vig:[85,95]    },
  { code: "BIOENER_ATMOS",        crit:[0,970],      vig:[970,990]  },
  { code: "BIOENER_LUM",          crit:[0,0],        vig:[0,10]     },
  { code: "BIOENER_UV",           crit:[8,11],       vig:[5,8]      },
  { code: "BIOENER_ELEVATION",    crit:[0,0],        vig:[0,5]      },
  { code: "BIOENER_TEMP_IN",      crit:[55,60],      vig:[45,55]    },
  { code: "BIOENER_PH",           crit:[0,6],        vig:[6,6.5]    },
  { code: "BIOENER_PRESSION_KPA", crit:[200,300],    vig:[150,200]  },
  { code: "BIOENER_CH4_PPM",      crit:[8000,10000], vig:[5000,8000]},
  { code: "BIOENER_CH4_RAW",      crit:[3500,4095],  vig:[2500,3500]},
  { code: "BIOENER_MQ135",        crit:[800,4095],   vig:[400,800]  },
  { code: "BIOENER_NPK_N",        crit:[0,0],        vig:[0,10]     },
  { code: "BIOENER_NPK_P",        crit:[0,0],        vig:[0,10]     },
  { code: "BIOENER_NPK_K",        crit:[0,0],        vig:[0,10]     },
];

function getNiveau(val: number, cfg: typeof ALL_CONFIGS[0]) {
  if (cfg.crit[0] !== cfg.crit[1] && val >= cfg.crit[0] && val <= cfg.crit[1]) return "critique";
  if (cfg.vig[0]  !== cfg.vig[1]  && val >= cfg.vig[0]  && val <= cfg.vig[1])  return "vigilance";
  return "normal";
}

const AlertsWidget = () => {
  const { data, loading } = useBioEnerflow(10000);
  const navigate = useNavigate();

  const getVal = (code: string) => data[code]?.valeur ?? 0;

  const counts = ALL_CONFIGS.reduce(
    (acc, cfg) => {
      const n = getNiveau(getVal(cfg.code), cfg);
      acc[n]++;
      return acc;
    },
    { critique: 0, vigilance: 0, normal: 0 } as Record<string, number>
  );

  const total = ALL_CONFIGS.length;
  const scoreHealth = loading ? 0 : Math.round((counts.normal / total) * 100);

  return (
    <div className="card-dashboard h-full animate-fade-in" style={{
      animationDelay: "480ms",
      background: "linear-gradient(180deg, #FEF2F2 0%, #fff 30%)",
      border: "1px solid #FECACA",
      boxShadow: "0 2px 10px rgba(239,68,68,0.08)",
    }}>

      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"16px" }}>
        <div style={{ display:"flex", alignItems:"center", gap:"8px" }}>
          <Bell style={{ width:"18px", height:"18px", color:"#DC2626" }} />
          <span style={{ fontSize:"15px", fontWeight:700, color:"#111827" }}>Alertes du système</span>
        </div>
        <span style={{
          fontSize:"11px", fontWeight:800, color:"#DC2626",
          background:"#FEE2E2", borderRadius:"100px", padding:"3px 10px"
        }}>
          {total} capteurs
        </span>
      </div>

      <div style={{
        background: scoreHealth >= 80 ? "#F0FDF4" : scoreHealth >= 50 ? "#FFFBEB" : "#FEF2F2",
        borderRadius:"12px", padding:"14px 16px", marginBottom:"14px",
        border: `1.5px solid ${scoreHealth >= 80 ? "#22C55E44" : scoreHealth >= 50 ? "#F59E0B44" : "#EF444444"}`
      }}>
        <div style={{ fontSize:"12px", color:"#6B7280", fontWeight:600, marginBottom:"4px" }}>Santé globale du système</div>
        <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
          <div style={{ fontSize:"32px", fontWeight:900, color: scoreHealth >= 80 ? "#16A34A" : scoreHealth >= 50 ? "#B45309" : "#B91C1C" }}>
            {scoreHealth}%
          </div>
          <div style={{ flex:1 }}>
            <div style={{ background:"rgba(0,0,0,0.08)", borderRadius:"100px", height:"8px", overflow:"hidden" }}>
              <div style={{
                width:`${scoreHealth}%`, height:"100%", borderRadius:"100px",
                background: scoreHealth >= 80 ? "linear-gradient(90deg,#4ADE80,#16A34A)" : scoreHealth >= 50 ? "linear-gradient(90deg,#FBBF24,#F59E0B)" : "linear-gradient(90deg,#F87171,#EF4444)",
                transition:"width 0.5s ease"
              }} />
            </div>
            <div style={{ fontSize:"11px", color:"#9CA3AF", marginTop:"4px" }}>
              {counts.normal} normal · {counts.vigilance} vigilance · {counts.critique} critique
            </div>
          </div>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"8px", marginBottom:"14px" }}>
        <div style={{ background:"#FEF2F2", borderRadius:"10px", padding:"10px", textAlign:"center", border:"1px solid #EF444433" }}>
          <AlertCircle style={{ width:"18px", height:"18px", color:"#EF4444", margin:"0 auto 4px" }} />
          <div style={{ fontSize:"22px", fontWeight:800, color:"#B91C1C" }}>{counts.critique}</div>
          <div style={{ fontSize:"10px", color:"#B91C1C", fontWeight:700 }}>Critiques</div>
        </div>
        <div style={{ background:"#FFFBEB", borderRadius:"10px", padding:"10px", textAlign:"center", border:"1px solid #F59E0B33" }}>
          <AlertTriangle style={{ width:"18px", height:"18px", color:"#F59E0B", margin:"0 auto 4px" }} />
          <div style={{ fontSize:"22px", fontWeight:800, color:"#B45309" }}>{counts.vigilance}</div>
          <div style={{ fontSize:"10px", color:"#B45309", fontWeight:700 }}>Vigilance</div>
        </div>
        <div style={{ background:"#F0FDF4", borderRadius:"10px", padding:"10px", textAlign:"center", border:"1px solid #22C55E33" }}>
          <CheckCircle style={{ width:"18px", height:"18px", color:"#22C55E", margin:"0 auto 4px" }} />
          <div style={{ fontSize:"22px", fontWeight:800, color:"#15803D" }}>{counts.normal}</div>
          <div style={{ fontSize:"10px", color:"#15803D", fontWeight:700 }}>Normal</div>
        </div>
      </div>

      <button
        onClick={() => navigate("/alertes")}
        style={{
          width:"100%", padding:"12px", borderRadius:"10px",
          background:"linear-gradient(90deg, #DC2626, #B91C1C)", border:"none",
          color:"#fff", fontSize:"14px", fontWeight:700,
          cursor:"pointer", transition:"opacity 0.2s"
        }}
        onMouseEnter={e => (e.currentTarget.style.opacity = "0.88")}
        onMouseLeave={e => (e.currentTarget.style.opacity = "1")}
      >
        Voir le journal des alertes →
      </button>

    </div>
  );
};

export default AlertsWidget;
