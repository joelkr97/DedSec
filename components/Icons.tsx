import {
  Building2, CircleAlert, Construction, Droplets, Landmark, Lightbulb,
  TrafficCone, Trash2, Waves, type LucideIcon,
} from "lucide-react";

// Lucide icons, matching the original in-app CivicTrack (no emoji icons).
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  construction: Construction,
  lightbulb: Lightbulb,
  "trash-2": Trash2,
  waves: Waves,
  droplets: Droplets,
  landmark: Landmark,
  "traffic-cone": TrafficCone,
  "circle-alert": CircleAlert,
};

export function CategoryIcon({ name, size = 24, color }: { name: string; size?: number; color?: string }) {
  const Icon = CATEGORY_ICONS[name] || CircleAlert;
  return <Icon size={size} color={color} strokeWidth={2} aria-hidden />;
}

export function LogoTile({ size = 38 }: { size?: number }) {
  return (
    <span
      className="grid shrink-0 place-items-center rounded-lg bg-civic-yellow text-civic-navy"
      style={{ width: size, height: size }}
      aria-hidden
    >
      <Building2 size={Math.round(size * 0.58)} strokeWidth={2.2} />
    </span>
  );
}
