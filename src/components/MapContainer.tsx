import React from "react";
import { GoogleMap, LoadScript, Marker } from '@react-google-maps/api';

interface MapContainerProps {
  googleMapsApiKey?: string;
  lat?: number;
  lng?: number;
  height?: string | number;
}

const MapContainer: React.FC<MapContainerProps> = ({
  googleMapsApiKey,
  lat = 14.7483,
  lng = -17.4561,
  height = "300px",
}) => {
  const mapStyles = {
    height,
    width: "100%",
    borderRadius: "10px",
  } as React.CSSProperties;

  const defaultCenter = {
    lat,
    lng,
  };

  if (!googleMapsApiKey) {
    return (
      <div className="bg-white rounded-lg shadow p-6 border border-gray-100">
        <h3 className="text-lg font-semibold mb-2">MapContainer</h3>
        <p className="text-sm text-muted-foreground">Aucune clé Google Maps trouvée. Ajoutez une variable d'environnement <code>VITE_GOOGLE_MAPS_API_KEY</code> pour afficher la carte ici.</p>
      </div>
    );
  }

  return (
    <div className="animate-backInUp" style={{ marginTop: '20px', animationDelay: '400ms' }}>
      <LoadScript googleMapsApiKey={googleMapsApiKey}>
        <GoogleMap
          mapContainerStyle={mapStyles}
          zoom={15}
          center={defaultCenter}
        >
          <Marker position={defaultCenter} />
        </GoogleMap>
      </LoadScript>
    </div>
  )
}

export default MapContainer;
