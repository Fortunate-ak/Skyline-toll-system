import { useEffect, useState } from "react";
import { divIcon, LatLngBounds } from "leaflet";
import { Marker, Popup, useMap } from "react-leaflet";
import { MapView } from "@/components/Map";
import { Card } from "@/components/ui/card";
import { MapPin } from "lucide-react";
import {
  ZIMBABWE_TOLLGATES,
  type ZimbabweTollgate,
} from "@shared/zimbabweTollgates";

interface TollgateMapProps {
  height?: string;
  showDetails?: boolean;
}

const tollgateIcon = divIcon({
  className: "",
  html: '<div style="display:grid;place-items:center;width:30px;height:30px;border:2px solid white;border-radius:50%;background:#1d4ed8;color:white;font:700 14px sans-serif;box-shadow:0 2px 6px #0006">T</div>',
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

function MapController({ selected }: { selected: ZimbabweTollgate | null }) {
  const map = useMap();

  useEffect(() => {
    if (selected) {
      map.flyTo([selected.latitude, selected.longitude], 10, { duration: 0.5 });
      return;
    }
    const bounds = new LatLngBounds(
      ZIMBABWE_TOLLGATES.map(({ latitude, longitude }) => [latitude, longitude])
    );
    map.fitBounds(bounds, { padding: [24, 24] });
  }, [map, selected]);

  return null;
}

export function TollgateMap({
  height = "h-96",
  showDetails = true,
}: TollgateMapProps) {
  const [selectedTollgate, setSelectedTollgate] =
    useState<ZimbabweTollgate | null>(null);
  const tollgates = ZIMBABWE_TOLLGATES;

  return (
    <div className="space-y-4">
      <Card className="card-elegant p-0 overflow-hidden">
        <MapView
          initialCenter={[-19.0154, 29.1549]}
          initialZoom={7}
          className={height}
        >
          <MapController selected={selectedTollgate} />
          {tollgates.map((tollgate) => (
            <Marker
              key={tollgate.id}
              position={[tollgate.latitude, tollgate.longitude]}
              icon={tollgateIcon}
              eventHandlers={{
                click: () => setSelectedTollgate(tollgate),
              }}
            >
              <Popup>
                <strong>{tollgate.name}</strong>
                <br />
                {tollgate.province}
              </Popup>
            </Marker>
          ))}
        </MapView>
      </Card>

      {showDetails && selectedTollgate && (
        <Card className="card-elegant">
          <div className="flex items-start space-x-4">
            <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center flex-shrink-0">
              <MapPin className="w-6 h-6 text-accent" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-foreground mb-1">{selectedTollgate.name}</h3>
              <p className="text-sm text-muted-foreground mb-3">{selectedTollgate.province}</p>
              <div className="text-sm">
                <p className="text-muted-foreground">Coordinates</p>
                <p className="font-medium text-foreground text-xs">
                  {selectedTollgate.latitude.toFixed(4)}, {selectedTollgate.longitude.toFixed(4)}
                </p>
              </div>
              <a
                className="mt-3 inline-block text-sm font-medium text-accent underline"
                href={`https://www.google.com/maps/dir/?api=1&destination=${selectedTollgate.latitude},${selectedTollgate.longitude}`}
                target="_blank"
                rel="noreferrer"
              >
                Get directions
              </a>
            </div>
          </div>
        </Card>
      )}

      {/* Tollgate List */}
      <Card className="card-elegant">
        <h3 className="text-lg font-bold text-foreground mb-4">Tollgates ({tollgates.length})</h3>
        {tollgates.length > 0 ? (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {tollgates.map((tollgate) => (
              <button
                key={tollgate.id}
                onClick={() => setSelectedTollgate(tollgate)}
                className={`w-full text-left p-3 rounded-lg transition-all duration-200 ${
                  selectedTollgate?.id === tollgate.id
                    ? "bg-accent text-accent-foreground"
                    : "bg-muted hover:bg-muted/80"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium">{tollgate.name}</p>
                    <p className="text-xs opacity-75 mt-1">{tollgate.province}</p>
                  </div>
                  <MapPin className="h-4 w-4 shrink-0" />
                </div>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-8">No tollgates available</p>
        )}
        <p className="mt-4 text-xs text-muted-foreground">
          Location data:{" "}
          <a
            href="https://www.zinara.co.zw/locations/?kind=tollgate"
            target="_blank"
            rel="noreferrer"
            className="underline"
          >
            ZINARA
          </a>
          . Coordinates may be approximate.
        </p>
      </Card>
    </div>
  );
}
