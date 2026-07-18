// ── Config ────────────────────────────────────────────
const API_BASE = "https://api.bionrflow.tech";

// ── Types ─────────────────────────────────────────────
export interface Capteur {
  code      : string;
  nom       : string;
  unite     : string;
  valeur    : number;
  timestamp : string;
}

export interface ApiResponse {
  capteurs    : Capteur[];
  last_update : string;
  count       : number;
}

// ── Fetch tous les capteurs ───────────────────────────
export async function fetchCapteurs(): Promise<ApiResponse> {
  const res = await fetch(`${API_BASE}/api/capteurs`);
  if (!res.ok) throw new Error("Erreur API BioEnerflow");
  return res.json();
}

// ── Fetch un capteur spécifique ───────────────────────
export async function fetchCapteur(code: string): Promise<Capteur> {
  const res = await fetch(`${API_BASE}/api/capteurs/${code}`);
  if (!res.ok) throw new Error(`Capteur ${code} introuvable`);
  return res.json();
}

// ── Hook React ────────────────────────────────────────
import { useState, useEffect } from "react";

export function useBioEnerflow(intervalMs = 10000) {
  const [data, setData]       = useState<Record<string, Capteur>>({});
  const [lastUpdate, setLastUpdate] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetchCapteurs();
        const map: Record<string, Capteur> = {};
        res.capteurs.forEach(c => { map[c.code] = c; });
        setData(map);
        setLastUpdate(res.last_update);
        setError(null);
      } catch (e) {
        setError("API non disponible");
      } finally {
        setLoading(false);
      }
    };
    load();
    const id = setInterval(load, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  // Helpers par catégorie
  const env = {
    temp      : data["BIOENER_TEMP"],
    hum       : data["BIOENER_HUM"],
    atmos     : data["BIOENER_ATMOS"],
    elevation : data["BIOENER_ELEVATION"],
    lum       : data["BIOENER_LUM"],
    uv        : data["BIOENER_UV"],
    gps       : data["BIOENER_GPS"],
  };

  const digesteur = {
    temp_in   : data["BIOENER_TEMP_IN"],
    ph        : data["BIOENER_PH"],
    pression  : data["BIOENER_PRESSION_KPA"],
  };

  const gaz = {
    ch4_ppm   : data["BIOENER_CH4_PPM"],
    ch4_raw   : data["BIOENER_CH4_RAW"],
    mq135     : data["BIOENER_MQ135"],
  };

  const sol = {
    npk_n     : data["BIOENER_NPK_N"],
    npk_p     : data["BIOENER_NPK_P"],
    npk_k     : data["BIOENER_NPK_K"],
  };

  return { data, env, digesteur, gaz, sol, lastUpdate, loading, error };
}

// ── Helper getValeur ──────────────────────────────────
export function getValeur(
  data: Record<string, Capteur>,
  code: string,
  defaut = 0
): number {
  return data[code]?.valeur ?? defaut;
}

// ── Alias pour compatibilité ──────────────────────────
export type CapteurData = Capteur;
