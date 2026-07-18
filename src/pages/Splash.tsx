import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";

function Splash() {
  const navigate = useNavigate();
  return (
    <div style={{
      display: "flex", minHeight: "100dvh",
      alignItems: "center", justifyContent: "center",
      background: "#f0fdf4", padding: "0",
    }}>
      <div style={{
        position: "relative", display: "flex",
        minHeight: "100dvh", width: "100%", maxWidth: "440px",
        flexDirection: "column", overflow: "hidden",
        background: "linear-gradient(180deg, #BBF7D0 0%, #DCFCE7 40%, #F0FDF4 100%)",
      }}>
        <style>{`
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-14px); }
          }
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(16px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .splash-fade-1 { animation: fadeInUp 0.6s ease-out both; }
          .splash-fade-2 { animation: fadeInUp 0.6s ease-out 0.15s both; }
          .splash-fade-3 { animation: fadeInUp 0.6s ease-out 0.3s both; }
        `}</style>

        {/* Halos lumineux — plus marqués */}
        <div style={{ pointerEvents:"none", position:"absolute", top:"-100px", right:"-90px", height:"320px", width:"320px", borderRadius:"50%", background:"radial-gradient(circle, rgba(34,197,94,0.35), transparent 70%)", filter:"blur(40px)" }} />
        <div style={{ pointerEvents:"none", position:"absolute", bottom:"140px", left:"-110px", height:"300px", width:"300px", borderRadius:"50%", background:"radial-gradient(circle, rgba(16,185,129,0.3), transparent 70%)", filter:"blur(40px)" }} />
        <div style={{ pointerEvents:"none", position:"absolute", top:"140px", left:"10px", height:"180px", width:"180px", borderRadius:"50%", background:"radial-gradient(circle, rgba(250,204,21,0.22), transparent 70%)", filter:"blur(32px)" }} />

        {/* Logo */}
        <div className="splash-fade-1" style={{ position:"relative", zIndex:10, display:"flex", flexDirection:"column", justifyContent:"flex-start", padding:"0px 16px 0" }}>
          <img src="/splash-logo.png" alt="BioenerFlow"
            style={{ height:"176px", width:"auto", objectFit:"contain" }} />
        </div>

        {/* Mascotte animee — halo derriere pour ressortir */}
        <div className="splash-fade-2" style={{ position:"relative", zIndex:10, display:"flex", flex:1, alignItems:"flex-start", justifyContent:"center", padding:"0 40px 0", marginTop:"-20px" }}>
          <div style={{ position:"relative", display:"flex", justifyContent:"center" }}>
            <div style={{
              position:"absolute", top:"50%", left:"50%",
              transform:"translate(-50%,-50%)",
              width:"260px", height:"260px", borderRadius:"50%",
              background:"radial-gradient(circle, rgba(255,255,255,0.55), transparent 70%)",
              pointerEvents:"none",
            }} />
            <img src="/mascotte.png" alt="Bioneo"
              style={{
                position:"relative",
                width:"100%", maxWidth:"280px",
                objectFit:"contain",
                animation:"float 3.5s ease-in-out infinite",
                filter:"drop-shadow(0 14px 24px rgba(21,128,61,0.25))",
              }} />
          </div>
        </div>

        {/* Bouton Se connecter — degrade + ombre coloree */}
        <div className="splash-fade-3" style={{ position:"relative", zIndex:10, display:"flex", flexDirection:"column", alignItems:"center", padding:"0 32px 24px", textAlign:"center" }}>
          <button
            onClick={() => navigate("/login")}
            style={{
              display:"inline-flex", alignItems:"center", gap:"8px",
              borderRadius:"100px",
              background:"linear-gradient(90deg, #22C55E, #15803D)",
              padding:"16px 32px",
              fontSize:"16px", fontWeight:700,
              color:"#fff", border:"none",
              cursor:"pointer",
              boxShadow:"0 10px 26px rgba(21,128,61,0.4)",
              width:"100%", maxWidth:"320px",
              justifyContent:"center",
              transition:"transform 0.15s ease, box-shadow 0.15s ease",
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 14px 30px rgba(21,128,61,0.48)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 10px 26px rgba(21,128,61,0.4)"; }}>
            Se connecter
            <ArrowRight style={{ height:"18px", width:"18px" }} />
          </button>
        </div>
      </div>
    </div>
  );
}
export default Splash;
