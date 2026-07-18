import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";
import { fetchCapteurs, getValeur } from "@/lib/bioenerflow-api";
import { AlertCircle, AlertTriangle, CheckCircle, Lightbulb } from "lucide-react";

const ALL_ALERTS = [
  {
    code: "BIOENER_TEMP", crit:[45,60], vig:[35,45],
    titre_crit: "Chaleur excessive autour du digesteur",
    titre_vig:  "Temperature ambiante elevee",
    explication_crit: "Il fait trop chaud pres du digesteur. Les bacteries qui produisent le biogaz peuvent mourir au-dessus de 45°C.",
    explication_vig:  "La temperature commence a monter. Si elle continue, la production de biogaz va baisser.",
    action_crit: "Ombrager le digesteur immediatement et arroser legerement la surface pour le refroidir.",
    action_vig:  "Surveiller la temperature toutes les heures. Prevoir un ombrage si elle continue a monter.",
    unite: "°C",
  },
  {
    code: "BIOENER_HUM", crit:[95,100], vig:[85,95],
    titre_crit: "Humidite critique — risque de moisissures",
    titre_vig:  "Humidite trop elevee",
    explication_crit: "L'air est quasiment sature en eau. Des moisissures peuvent se former et endommager l'installation.",
    explication_vig:  "L'humidite est forte. Cela peut provoquer de la condensation sur les tuyaux et le boitier electronique.",
    action_crit: "Ouvrir les ouvertures de ventilation du site. Verifier qu'aucun tuyau ne fuit.",
    action_vig:  "Ameliorer la circulation d'air autour du digesteur.",
    unite: "%",
  },
  {
    code: "BIOENER_PH", crit:[0,6], vig:[6,6.5],
    titre_crit: "Le digesteur s'acidifie — production de biogaz en danger",
    titre_vig:  "pH trop bas — surveiller de pres",
    explication_crit: "Le pH est trop acide. Les bacteries methanogenes ne peuvent plus travailler correctement. La production de biogaz va s'arreter si rien n'est fait.",
    explication_vig:  "Le pH commence a baisser. C'est un signe precoce d'acidification. Agir maintenant evite un probleme grave.",
    action_crit: "Ajouter 500g de bicarbonate de sodium (soude alimentaire) dans le digesteur. Reduire les intrants de cuisine acides (restes de fruits, tomates).",
    action_vig:  "Reduire les intrants acides. Ajouter un peu de fumier bovin pour stabiliser le pH.",
    unite: "pH",
  },
  {
    code: "BIOENER_PRESSION_KPA", crit:[200,300], vig:[150,200],
    titre_crit: "DANGER — Surpression dans le digesteur",
    titre_vig:  "Pression biogaz trop elevee",
    explication_crit: "La pression a atteint un niveau dangereux. Le digesteur risque de se dechirer ou d'exploser si le gaz n'est pas evacue.",
    explication_vig:  "La pression monte. Le circuit de sortie du gaz est peut-etre partiellement bouche.",
    action_crit: "OUVRIR MAINTENANT la vanne de securite. Ne pas allumer de flamme a proximite. Appeler le technicien.",
    action_vig:  "Verifier que la vanne de sortie du gaz est bien ouverte. Verifier les tuyaux pour detecter un bouchon.",
    unite: "kPa",
  },
  {
    code: "BIOENER_CH4_PPM", crit:[8000,10000], vig:[5000,8000],
    titre_crit: "DANGER — Concentration de methane critique",
    titre_vig:  "Taux de methane eleve dans l'air",
    explication_crit: "Le taux de methane dans l'air est tres dangereux. Le methane est explosif et peut provoquer un incendie ou une asphyxie.",
    explication_vig:  "Le methane commence a s'accumuler dans l'air. Il y a probablement une petite fuite quelque part.",
    action_crit: "EVACUER LA ZONE. Couper toute source de flamme ou d'etincelle. Ventiler en ouvrant toutes les ouvertures. Appeler le technicien.",
    action_vig:  "Ventiler la zone. Inspecter visuellement les raccords et tuyaux pour trouver une fuite. Ne pas allumer de flamme.",
    unite: "ppm",
  },
  {
    code: "BIOENER_MQ135", crit:[800,4095], vig:[400,800],
    titre_crit: "Air irrespirable — CO2 ou NH3 tres eleve",
    titre_vig:  "Qualite de l'air degradee",
    explication_crit: "La concentration de gaz nocifs (dioxyde de carbone, ammoniaque) est dangereuse pour la sante. Ne pas rester dans cette zone sans protection.",
    explication_vig:  "L'air contient des gaz en quantite anormale. Cela vient probablement d'une fuite de digestat ou d'un manque de ventilation.",
    action_crit: "Quitter la zone immediatement. Ventiler en grand. Ne revenir qu'avec un masque de protection. Appeler le technicien.",
    action_vig:  "Aerer la zone. Verifier qu'aucun digestat ne deborde. Controler les raccords.",
    unite: "ADC",
  },
  {
    code: "BIOENER_LUM", crit:[0,0], vig:[0,10],
    titre_crit: "",
    titre_vig:  "Capteur de lumiere obstrué ou en panne",
    explication_crit: "",
    explication_vig:  "Le capteur de luminosite n'enregistre presque rien. Il est peut-etre couvert de poussiere ou mal positionne.",
    action_crit: "",
    action_vig:  "Nettoyer la surface du capteur SEN0500 avec un chiffon propre. Verifier qu'il n'est pas cache par un objet.",
    unite: "lux",
  },
  {
    code: "BIOENER_NPK_N", crit:[0,0], vig:[0,10],
    titre_crit: "",
    titre_vig:  "Azote tres faible dans l'engrais produit",
    explication_crit: "",
    explication_vig:  "Le digestat produit contient peu d'azote. L'engrais sera moins efficace pour les cultures.",
    action_crit: "",
    action_vig:  "Ajouter des intrants riches en azote : fumier bovin, dechets de cuisine proteines (restes de viande, legumineuses).",
    unite: "mg/kg",
  },
  {
    code: "BIOENER_NPK_P", crit:[0,0], vig:[0,10],
    titre_crit: "",
    titre_vig:  "Phosphore faible dans l'engrais produit",
    explication_crit: "",
    explication_vig:  "Le digestat manque de phosphore. Les plantes auront du mal a developper leurs racines.",
    action_crit: "",
    action_vig:  "Ajouter des residus de poisson, des cendres d'os ou des dechets de volaille dans les intrants.",
    unite: "mg/kg",
  },
  {
    code: "BIOENER_NPK_K", crit:[0,0], vig:[0,10],
    titre_crit: "",
    titre_vig:  "Potassium faible dans l'engrais produit",
    explication_crit: "",
    explication_vig:  "Le digestat manque de potassium. Les cultures seront moins resistantes aux maladies.",
    action_crit: "",
    action_vig:  "Ajouter des cendres de bois ou des residus de banane dans les intrants du digesteur.",
    unite: "mg/kg",
  },
];

type Niv = "critique" | "vigilance";

function getNiveau(val: number, cfg: typeof ALL_ALERTS[0]): Niv | null {
  if (cfg.crit[0] !== cfg.crit[1] && val >= cfg.crit[0] && val <= cfg.crit[1]) return "critique";
  if (cfg.vig[0]  !== cfg.vig[1]  && val >= cfg.vig[0]  && val <= cfg.vig[1])  return "vigilance";
  return null;
}

const smallChartData = [
  { name: "Lun", critique: 2, vigilance: 3, normal: 8  },
  { name: "Mar", critique: 4, vigilance: 5, normal: 6  },
  { name: "Mer", critique: 1, vigilance: 2, normal: 12 },
  { name: "Jeu", critique: 6, vigilance: 4, normal: 5  },
  { name: "Ven", critique: 3, vigilance: 6, normal: 6  },
  { name: "Sam", critique: 5, vigilance: 3, normal: 7  },
  { name: "Dim", critique: 1, vigilance: 2, normal: 12 },
];

const AlertsSection = () => {
  const [capteurs, setCapteurs] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<Niv>("critique");
  const [resolved, setResolved] = useState<Set<string>>(new Set());

  useEffect(() => {
    const load = async () => {
      try { setCapteurs(await fetchCapteurs()); } catch {}
    };
    load();
    const id = setInterval(load, 10000);
    return () => clearInterval(id);
  }, []);

  const alerts = ALL_ALERTS
    .map(cfg => ({ cfg, val: getValeur(capteurs, cfg.code), niv: getNiveau(getValeur(capteurs, cfg.code), cfg) }))
    .filter(a => a.niv !== null && !resolved.has(a.cfg.code)) as { cfg: typeof ALL_ALERTS[0]; val: number; niv: Niv }[];

  const critiques  = alerts.filter(a => a.niv === "critique");
  const vigilances = alerts.filter(a => a.niv === "vigilance");
  const filtered   = activeTab === "critique" ? critiques : vigilances;

  return (
    <div className="space-y-4 flex flex-col">

      {/* Onglets */}
      <div className="flex items-center gap-3">
        <button onClick={() => setActiveTab("critique")} style={{
          padding: "8px 18px", borderRadius: "8px", fontWeight: 700, fontSize: "14px",
          border: "2px solid #EF4444", cursor: "pointer", transition: "all 0.2s",
          background: activeTab === "critique" ? "#EF4444" : "#FEF2F2",
          color: activeTab === "critique" ? "#fff" : "#B91C1C",
          display: "flex", alignItems: "center", gap: "7px"
        }}>
          <AlertCircle style={{ width: "15px", height: "15px" }} />
          Critiques
          <span style={{ background: "rgba(255,255,255,0.3)", color: activeTab === "critique" ? "#fff" : "#B91C1C", borderRadius: "100px", fontSize: "11px", fontWeight: 800, padding: "1px 7px", border: "1px solid #EF4444" }}>
            {critiques.length}
          </span>
        </button>
        <button onClick={() => setActiveTab("vigilance")} style={{
          padding: "8px 18px", borderRadius: "8px", fontWeight: 700, fontSize: "14px",
          border: "2px solid #F59E0B", cursor: "pointer", transition: "all 0.2s",
          background: activeTab === "vigilance" ? "#F59E0B" : "#FFFBEB",
          color: activeTab === "vigilance" ? "#fff" : "#B45309",
          display: "flex", alignItems: "center", gap: "7px"
        }}>
          <AlertTriangle style={{ width: "15px", height: "15px" }} />
          Vigilance
          <span style={{ background: "rgba(255,255,255,0.3)", color: activeTab === "vigilance" ? "#fff" : "#B45309", borderRadius: "100px", fontSize: "11px", fontWeight: 800, padding: "1px 7px", border: "1px solid #F59E0B" }}>
            {vigilances.length}
          </span>
        </button>
      </div>

      {/* Grille */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">

        {/* Alertes */}
        <div className="lg:col-span-2 flex flex-col">
          <div style={{
            background: activeTab === "critique" ? "#FEF2F2" : "#FFFBEB",
            border: `1px solid ${activeTab === "critique" ? "#EF444433" : "#F59E0B33"}`,
            borderRadius: "14px", padding: "18px", flex: 1, display: "flex", flexDirection: "column"
          }}>
            <h3 style={{ fontSize: "18px", fontWeight: 700, marginBottom: "14px", color: activeTab === "critique" ? "#B91C1C" : "#B45309" }}>
              {activeTab === "critique" ? "Alertes Critiques" : "Alertes Vigilance"} — {filtered.length} capteur{filtered.length > 1 ? "s" : ""}
            </h3>

            {filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "28px 0" }}>
                <CheckCircle style={{ width: "32px", height: "32px", color: "#22C55E", margin: "0 auto 10px" }} />
                <p style={{ fontSize: "14px", color: "#15803D", fontWeight: 600 }}>
                  Aucune alerte {activeTab === "critique" ? "critique" : "de vigilance"} en ce moment
                </p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "14px", maxHeight: "520px", overflowY: "auto" }}>
                {filtered.map(a => {
                  const titre = a.niv === "critique" ? a.cfg.titre_crit : a.cfg.titre_vig;
                  const explication = a.niv === "critique" ? a.cfg.explication_crit : a.cfg.explication_vig;
                  const action = a.niv === "critique" ? a.cfg.action_crit : a.cfg.action_vig;
                  if (!titre) return null;
                  return (
                    <div key={a.cfg.code} style={{
                      background: "#fff", borderRadius: "12px", padding: "16px",
                      border: `1.5px solid ${a.niv === "critique" ? "#EF444422" : "#F59E0B22"}`,
                      boxShadow: "0 2px 8px rgba(0,0,0,0.06)"
                    }}>
                      {/* Titre + valeur */}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
                        <div>
                          <span style={{
                            fontSize: "13px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.05em",
                            color: a.niv === "critique" ? "#B91C1C" : "#B45309",
                            background: a.niv === "critique" ? "#FEE2E2" : "#FEF3C7",
                            borderRadius: "100px", padding: "2px 8px", display: "inline-block", marginBottom: "6px"
                          }}>
                            {a.niv === "critique" ? "⚠ Critique" : "→ Vigilance"} · {a.cfg.unite !== "ADC" ? `${a.val} ${a.cfg.unite}` : "Capteur actif"}
                          </span>
                          <p style={{ fontSize: "18px", fontWeight: 700, color: "#111827", margin: 0, lineHeight: 1.3 }}>
                            {titre}
                          </p>
                        </div>
                        <button onClick={() => setResolved(prev => new Set([...prev, a.cfg.code]))}
                          style={{ background: "#F3F4F6", border: "none", borderRadius: "8px", padding: "6px 10px", fontSize: "14px", fontWeight: 700, color: "#6B7280", cursor: "pointer", flexShrink: 0, marginLeft: "10px" }}>
                          ✓ Résolu
                        </button>
                      </div>

                      {/* Explication */}
                      <div style={{ background: "#F9FAFB", borderRadius: "8px", padding: "10px 12px", marginBottom: "10px" }}>
                        <p style={{ fontSize: "15px", color: "#374151", lineHeight: 1.6, margin: 0 }}>
                          {explication}
                        </p>
                      </div>

                      {/* Action */}
                      <div style={{
                        background: a.niv === "critique" ? "#FEF2F2" : "#FFFBEB",
                        borderRadius: "8px", padding: "10px 12px",
                        borderLeft: `4px solid ${a.niv === "critique" ? "#EF4444" : "#F59E0B"}`,
                        display: "flex", gap: "8px", alignItems: "flex-start"
                      }}>
                        <Lightbulb style={{ width: "15px", height: "15px", color: a.niv === "critique" ? "#EF4444" : "#F59E0B", flexShrink: 0, marginTop: "2px" }} />
                        <p style={{ fontSize: "15px", fontWeight: 700, color: a.niv === "critique" ? "#B91C1C" : "#B45309", lineHeight: 1.6, margin: 0 }}>
                          {action}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Droite */}
        <div className="space-y-4">
          <div className="bg-card rounded-lg p-4 shadow-sm border border-border flex-1">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-semibold text-foreground">Alertes Actives</h3>
              <span style={{ background: critiques.length > 0 ? "#EF4444" : "#22C55E", color: "#fff", fontSize: "11px", fontWeight: 800, borderRadius: "100px", padding: "2px 8px" }}>
                {critiques.length + vigilances.length}
              </span>
            </div>
            <div className="space-y-2 max-h-64 overflow-auto">
              {alerts.slice(0, 6).map(a => (
                <div key={a.cfg.code} style={{
                  padding: "9px 12px", borderRadius: "8px",
                  background: a.niv === "critique" ? "#FEF2F2" : "#FFFBEB",
                  border: `1px solid ${a.niv === "critique" ? "#EF444422" : "#F59E0B22"}`
                }}>
                  <p style={{ fontSize: "14px", fontWeight: 700, margin: 0,
                    color: a.niv === "critique" ? "#B91C1C" : "#B45309" }}>
                    {a.niv === "critique" ? "⚠" : "→"} {a.cfg.titre_crit || a.cfg.titre_vig || a.cfg.code}
                  </p>
                </div>
              ))}
              {alerts.length === 0 && (
                <p style={{ fontSize: "13px", color: "#9CA3AF", textAlign: "center", padding: "12px 0" }}>
                  Tous les capteurs sont normaux
                </p>
              )}
            </div>
          </div>

          <div className="bg-card rounded-lg p-4 shadow-sm border border-border">
            <h3 className="text-base font-semibold text-foreground mb-1">Historique alertes</h3>
            <p className="text-sm text-muted-foreground mb-3">7 derniers jours</p>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={smallChartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#9CA3AF" />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
                    formatter={(v: any, name: string) => [
                      v,
                      name === "critique" ? "Critiques" : name === "vigilance" ? "Vigilance" : "Normal"
                    ]}
                  />
                  <Legend
                    iconType="circle"
                    wrapperStyle={{ fontSize: "11px", paddingTop: "6px" }}
                    formatter={(value) =>
                      value === "critique" ? "Critiques" : value === "vigilance" ? "Vigilance" : "Normal"
                    }
                  />
                  <Bar dataKey="critique"  stackId="a" fill="#EF4444" name="critique" />
                  <Bar dataKey="vigilance" stackId="a" fill="#F59E0B" name="vigilance" />
                  <Bar dataKey="normal"    stackId="a" fill="#22C55E" name="normal" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertsSection;
