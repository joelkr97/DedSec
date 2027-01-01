"use client";
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import Link from "next/link";
import { Complaint } from "@/lib/types";

export default function PublicMap({ complaints }: { complaints: Complaint[] }) {
  const withLoc = complaints.filter((c) => typeof c.lat === "number" && typeof c.lng === "number");
  const center: [number, number] = [13.1, 76.6]; // Karnataka, as in the original
  return (
    <MapContainer center={center} zoom={7} style={{ height: 560, width: "100%", borderRadius: 14 }} scrollWheelZoom={false}>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {withLoc.map((c) => (
        <CircleMarker key={c.id} center={[c.lat!, c.lng!]} radius={8} pathOptions={{ color: "#1e6edf", fillColor: "#5ea9f5", fillOpacity: 0.9, weight: 2 }}>
          <Popup>
            <strong>{c.title}</strong><br />
            {c.category} · {c.status}<br />
            <Link href={`/track/${c.id}`}>View {c.id}</Link>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
