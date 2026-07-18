import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";

const Login = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "", email: "", phone: "", password: "",
    orgName: "", orgType: "Ferme", region: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await new Promise(r => setTimeout(r, 1000));
      navigate("/dashboard");
    } catch {
      setError("Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "14px 16px", borderRadius: "12px",
    border: "1.5px solid #E5E7EB", fontSize: "15px", color: "#374151",
    background: "#F9FAFB", boxSizing: "border-box", outline: "none"
  };

  const labelStyle: React.CSSProperties = {
    fontSize: "15px", fontWeight: 700, color: "#374151",
    display: "block", marginBottom: "7px"
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", fontFamily: "'Manrope', sans-serif", background: "#fff" }}>

      <style>{`
        @keyframes float {
          0%   { transform: translateY(0px); }
          50%  { transform: translateY(-18px); }
          100% { transform: translateY(0px); }
        }
        @keyframes pulse-glow {
          0%   { box-shadow: 0 0 0 0 rgba(34,197,94,0.3); }
          70%  { box-shadow: 0 0 0 20px rgba(34,197,94,0); }
          100% { box-shadow: 0 0 0 0 rgba(34,197,94,0); }
        }
        input:focus, select:focus { outline: none !important; border-color: #22C55E !important; box-shadow: 0 0 0 4px rgba(34,197,94,0.12) !important; }
        input, select { transition: box-shadow 0.15s ease, border-color 0.15s ease; }
        .right-panel { display: none; }
        @media (min-width: 1024px) {
          .form-panel { width: 60% !important; }
          .right-panel { display: flex !important; width: 40%; }
        }
      `}</style>

      {/* ── FORMULAIRE (toujours visible) ── */}
      <div className="form-panel" style={{
        width: "100%", minHeight: "100vh",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: "32px 24px", overflowY: "auto",
        position: "relative", zIndex: 2,
        background: "linear-gradient(180deg, #F0FDF4 0%, #fff 22%)"
      }}>
        <div style={{ pointerEvents: "none", position: "absolute", top: "-60px", right: "-60px", width: "220px", height: "220px", borderRadius: "50%", background: "radial-gradient(circle, rgba(34,197,94,0.18), transparent 70%)", filter: "blur(36px)", zIndex: 0 }} />
        <div style={{ pointerEvents: "none", position: "absolute", bottom: "-60px", left: "-60px", width: "220px", height: "220px", borderRadius: "50%", background: "radial-gradient(circle, rgba(16,185,129,0.14), transparent 70%)", filter: "blur(36px)", zIndex: 0 }} />
        {/* Déco coins — uniquement desktop */}
        <div style={{ position: "fixed", top: -50, left: -50, width: 160, height: 160, borderRadius: "36px", background: "hsl(145,63%,42%)", transform: "rotate(20deg)", opacity: 0.9, zIndex: 1 }} className="hidden lg:block" />

        <div style={{ width: "100%", maxWidth: "420px", position: "relative", zIndex: 3 }}>

          {/* Logo BioEnerflow haut gauche — mobile seulement */}
          <div className="lg:hidden" style={{ marginBottom: "20px" }}>
            <img src="/logo-bioenerflow.jpeg" alt="BioEnerflow"
              style={{ height: "50px", width: "auto", borderRadius: "10px", objectFit: "contain" }} />
          </div>

          {/* Logo centre */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "24px" }}>

            {/* Bionéo — mobile seulement */}
            <div className="lg:hidden" style={{
              width: "160px", height: "160px", marginBottom: "8px",
              animation: "float 3s ease-in-out infinite"
            }}>
              <img src="/mascotte.png" alt="Bioneo"
                style={{ width: "160px", height: "160px", objectFit: "contain" }} />
            </div>

            {/* Logo BioEnerflow en cercle — desktop seulement */}
            <div className="hidden lg:flex" style={{
              width: "90px", height: "90px", borderRadius: "50%",
              border: "3px solid hsl(145,63%,42%)", background: "#F0FDF4",
              overflow: "hidden", alignItems: "center",
              justifyContent: "center", animation: "pulse-glow 2s infinite",
              marginBottom: "12px"
            }}>
              <img src="/logo-bioenerflow.jpeg" alt="BioEnerflow"
                style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <h1 style={{ fontSize: "28px", fontWeight: 800, color: "#111827", margin: 0 }}>
              {mode === "login" ? "Connexion" : "Inscription"}
            </h1>
            <p style={{ fontSize: "14px", color: "#6B7280", margin: "4px 0 0", textAlign: "center" }}>
              {mode === "login" ? "Accedez a votre espace BioEnerflow" : "Creez votre compte BioEnerflow"}
            </p>
          </div>

          {error && (
            <div style={{ background: "#FEF2F2", border: "1px solid #EF4444", borderRadius: "10px", padding: "10px 14px", fontSize: "13px", color: "#B91C1C", fontWeight: 600, marginBottom: "16px" }}>
              {error}
            </div>
          )}

          {/* Champs inscription */}
          {mode === "register" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginBottom: "14px" }}>
              <div>
                <label style={labelStyle}>Nom complet</label>
                <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Ex: Moussa Diop" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Organisation / Ferme</label>
                <input type="text" name="orgName" value={form.orgName} onChange={handleChange} placeholder="Ex: Boukhou Farm" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Type d'organisation</label>
                <select name="orgType" value={form.orgType} onChange={handleChange} style={inputStyle}>
                  <option>Ferme</option>
                  <option>Restaurant</option>
                  <option>Collectivite</option>
                  <option>Menage domestique</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Region / Ville</label>
                <input type="text" name="region" value={form.region} onChange={handleChange} placeholder="Ex: Thies, Senegal" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Telephone</label>
                <input type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="+221 77 000 00 00" style={inputStyle} />
              </div>
            </div>
          )}

          {/* Email + mot de passe */}
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div>
              <label style={labelStyle}>Email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="exemple@email.com" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Mot de passe</label>
              <div style={{ position: "relative" }}>
                <input type={showPassword ? "text" : "password"} name="password" value={form.password}
                  onChange={handleChange} placeholder="••••••••"
                  style={{ ...inputStyle, paddingRight: "52px" }} />
                <button onClick={() => setShowPassword(s => !s)} style={{
                  position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)",
                  background: "linear-gradient(135deg, #22C55E, #15803D)", border: "none", borderRadius: "8px",
                  width: "34px", height: "34px", cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 3px 8px rgba(21,128,61,0.35)"
                }}>
                  {showPassword ? <EyeOff style={{ width: "16px", height: "16px", color: "#fff" }} />
                                : <Eye    style={{ width: "16px", height: "16px", color: "#fff" }} />}
                </button>
              </div>
            </div>
          </div>

          {/* Boutons */}
          <div style={{ display: "flex", gap: "12px", marginTop: "22px" }}>
            <button onClick={() => mode === "register" ? handleSubmit() : setMode("register")} style={{
              flex: 1, padding: "15px", borderRadius: "100px",
              background: "linear-gradient(90deg, #22C55E, #15803D)", border: "none", color: "#fff",
              fontSize: "16px", fontWeight: 800, cursor: "pointer",
              opacity: loading ? 0.7 : 1,
              boxShadow: "0 8px 18px rgba(21,128,61,0.3)"
            }}>
              {mode === "register" ? (loading ? "..." : "S'inscrire") : "S'inscrire"}
            </button>
            <button onClick={() => mode === "login" ? handleSubmit() : setMode("login")} style={{
              flex: 1, padding: "15px", borderRadius: "100px",
              background: mode === "login" ? "linear-gradient(90deg, #22C55E, #15803D)" : "transparent",
              border: mode === "login" ? "none" : "2px solid #E5E7EB",
              color: mode === "login" ? "#fff" : "#6B7280",
              fontSize: "16px", fontWeight: 800, cursor: "pointer",
              opacity: loading ? 0.7 : 1,
              boxShadow: mode === "login" ? "0 8px 18px rgba(21,128,61,0.3)" : "none"
            }}>
              {mode === "login" ? (loading ? "..." : "Se connecter") : "Se connecter"}
            </button>
          </div>

          {mode === "login" && (
            <p style={{ textAlign: "center", fontSize: "14px", color: "hsl(145,63%,42%)", fontWeight: 700, cursor: "pointer", marginTop: "16px" }}>
              Mot de passe oublie ?
            </p>
          )}

          <p style={{ textAlign: "center", fontSize: "13px", color: "#9CA3AF", marginTop: "12px" }}>
            {mode === "login" ? "Pas encore de compte ? " : "Deja un compte ? "}
            <span onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}
              style={{ color: "hsl(145,63%,42%)", fontWeight: 800, cursor: "pointer" }}>
              {mode === "login" ? "S'inscrire" : "Se connecter"}
            </span>
          </p>
        </div>
      </div>

      {/* ── COLONNE DROITE — desktop seulement ── */}
      <div className="right-panel" style={{
        minHeight: "100vh", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        background: "linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 50%, #BBF7D0 100%)",
        position: "relative", overflow: "hidden",
      }}>
        <div style={{ textAlign: "center", marginBottom: "24px", zIndex: 2, padding: "0 24px" }}>
          <h2 style={{ fontSize: "22px", fontWeight: 800, color: "#14532D", lineHeight: 1.3 }}>
            Transformez vos biodigesteurs<br />en actifs intelligents
          </h2>
        </div>
        <div style={{ animation: "float 3.5s ease-in-out infinite", zIndex: 2 }}>
          <img src="/mascotte.png" alt="Bioneo"
            style={{ width: "320px", height: "320px", objectFit: "contain" }} />
        </div>
        <div style={{ display: "flex", gap: "14px", marginTop: "24px", zIndex: 2, padding: "0 16px" }}>
          {[
            { val: "6",       label: "Digesteurs" },
            { val: "51 m³/j", label: "Biogaz"     },
            { val: "94,9 t",  label: "CO₂e/an"    },
          ].map((s, i) => (
            <div key={i} style={{ background: "rgba(255,255,255,0.7)", borderRadius: "12px", padding: "10px 14px", textAlign: "center" }}>
              <div style={{ fontSize: "17px", fontWeight: 800, color: "#14532D" }}>{s.val}</div>
              <div style={{ fontSize: "11px", color: "#6B7280", fontWeight: 600 }}>{s.label}</div>
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", bottom: -40, right: -40, width: 160, height: 160, borderRadius: "36px", background: "hsl(145,63%,42%)", transform: "rotate(20deg)", opacity: 0.8 }} />
      </div>

    </div>
  );
};

export default Login;
