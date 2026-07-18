// ============================================================
// Hook React — polling toutes les 10s sur l'API BioEnerflow
// ============================================================
import { useState, useEffect } from "react";
import { fetchCapteurs, CapteurData } from "@/lib/bioenerflow-api";

export interface BioEnerflowState {
  capteurs: CapteurData[];
  loading: boolean;
  error: string | null;
  lastUpdate: string;
}

export function useBioEnerflow(): BioEnerflowState {
  const [capteurs, setCapteurs] = useState<CapteurData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<string>("");

  const fetchData = async () => {
    try {
      const data = await fetchCapteurs();
      setCapteurs(data);
      setError(null);
      setLastUpdate(new Date().toLocaleTimeString("fr-FR"));
    } catch (e) {
      setError("Impossible de joindre l'API BioEnerflow (port 4001)");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(); // appel immédiat au montage
    const interval = setInterval(fetchData, 10000); // puis toutes les 10s
    return () => clearInterval(interval);
  }, []);

  return { capteurs, loading, error, lastUpdate };
}
