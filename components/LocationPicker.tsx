"use client";
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, CircleMarker, useMapEvents } from "react-leaflet";

function ClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({ click(e) { onPick(e.latlng.lat, e.latlng.lng); } });
  return null;
}

export default function LocationPicker({ lat, lng, onPick }: { lat?: number; lng?: number; onPick: (lat: number, lng: number) => void }) {
  return (
    <div>
      <MapContainer center={[lat || 9.98, lng || 76.29]} zoom={12} style={{ height: 320, width: "100%", borderRadius: 12 }} scrollWheelZoom={false}>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <ClickHandler onPick={onPick} />
        {typeof lat === "number" && typeof lng === "number" && <CircleMarker center={[lat, lng]} radius={9} pathOptions={{ color: "#1d4ed8", fillOpacity: 0.8 }} />}
      </MapContainer>
      <p className="text-xs text-slate-500 mt-1">Click the map to set the location, or use GPS below. {typeof lat === "number" ? `Selected: ${lat.toFixed(4)}, ${lng!.toFixed(4)}` : "No location selected yet."}</p>
    </div>
  );
}
