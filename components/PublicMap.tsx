"use client";
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import Link from "next/link";
import { Complaint } from "@/lib/types";

export default function PublicMap({ complaints }: { complaints: Complaint[] }) {
  const withLoc = complaints.filter((c) => typeof c.lat === "number" && typeof c.lng === "number");
  const center: [number, number] = withLoc.length ? [withLoc[0].lat!, withLoc[0].lng!] : [9.98, 76.29];
  return (
    <MapContainer center={center} zoom={12} style={{ height: 420, width: "100%", borderRadius: 12 }} scrollWheelZoom={false}>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {withLoc.map((c) => (
        <CircleMarker key={c.id} center={[c.lat!, c.lng!]} radius={8} pathOptions={{ color: c.status === "Resolved" ? "#16a34a" : "#dc2626", fillOpacity: 0.7 }}>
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
