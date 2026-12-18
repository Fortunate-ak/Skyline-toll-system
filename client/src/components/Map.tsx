import "leaflet/dist/leaflet.css";
import type { LatLngExpression } from "leaflet";
import type { ReactNode } from "react";
import { MapContainer, TileLayer } from "react-leaflet";
import { cn } from "@/lib/utils";

interface MapViewProps {
  className?: string;
  initialCenter?: LatLngExpression;
  initialZoom?: number;
  children?: ReactNode;
}

export function MapView({
  className,
  initialCenter = [-19.0154, 29.1549],
  initialZoom = 7,
  children,
}: MapViewProps) {
  return (
    <MapContainer
      center={initialCenter}
      zoom={initialZoom}
      scrollWheelZoom={false}
      className={cn("w-full", className)}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {children}
    </MapContainer>
  );
}
