"use client";

import "leaflet/dist/leaflet.css";

import L from "leaflet";
import { MapContainer, Marker, TileLayer } from "react-leaflet";

/** Marqueur orange Dungeon (évite les icônes par défaut de Leaflet, mal résolues par les bundlers). */
const pinIcon = L.divIcon({
  className: "",
  iconSize: [24, 32],
  iconAnchor: [12, 30],
  html: `<svg width="24" height="32" viewBox="0 0 24 32"><path d="M12 30s10-9 10-17a10 10 0 0 0-20 0c0 8 10 17 10 17z" fill="#e8701a" stroke="#fff" stroke-width="2"/><circle cx="12" cy="13" r="4" fill="#fff"/></svg>`,
});

export interface LocationMapProps {
  latitude: number;
  longitude: number;
  /** Carte figée (vignette) ou navigable (fiche détaillée). */
  interactive?: boolean;
  zoom?: number;
  className?: string;
}

/** Carte OpenStreetMap centrée sur les coordonnées GPS d'un centre de données. */
export default function LocationMap({ latitude, longitude, interactive = false, zoom = 14, className }: LocationMapProps) {
  return (
    <MapContainer
      center={[latitude, longitude]}
      zoom={zoom}
      className={className}
      style={{ height: "100%", width: "100%", borderRadius: 8, zIndex: 0 }}
      dragging={interactive}
      scrollWheelZoom={interactive}
      doubleClickZoom={interactive}
      touchZoom={interactive}
      zoomControl={interactive}
      attributionControl={interactive}
      keyboard={interactive}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
      <Marker position={[latitude, longitude]} icon={pinIcon} />
    </MapContainer>
  );
}
