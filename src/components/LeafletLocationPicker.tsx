import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Check, Copy, LocateFixed, MapPin } from 'lucide-react';
import { AZERBAIJAN_CITIES } from '../constants/catalog';

interface LeafletLocationPickerProps {
  lat: number;
  lng: number;
  onChange: (coords: { lat: number; lng: number }) => void;
}

const pinIcon = L.divIcon({
  className: 'vebex-map-pin',
  html: `<div style="width:28px;height:28px;border-radius:9999px;background:#22D3EE;border:3px solid #0E1016;box-shadow:0 4px 14px rgba(34,211,238,0.55);display:flex;align-items:center;justify-content:center;"><div style="width:8px;height:8px;border-radius:9999px;background:#0E1016;"></div></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

export function LeafletLocationPicker({ lat, lng, onChange }: LeafletLocationPickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const [tileError, setTileError] = useState(false);
  const [geoMessage, setGeoMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [lat, lng],
      zoom: 12,
      zoomControl: true,
    });

    const tiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    });

    tiles.on('tileerror', () => {
      setTileError(true);
    });
    tiles.on('tileload', () => {
      setTileError(false);
    });

    tiles.addTo(map);

    const marker = L.marker([lat, lng], {
      draggable: true,
      icon: pinIcon,
    }).addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      onChange({
        lat: Number(pos.lat.toFixed(6)),
        lng: Number(pos.lng.toFixed(6)),
      });
    });

    map.on('click', (event: L.LeafletMouseEvent) => {
      const next = {
        lat: Number(event.latlng.lat.toFixed(6)),
        lng: Number(event.latlng.lng.toFixed(6)),
      };
      marker.setLatLng([next.lat, next.lng]);
      onChange(next);
    });

    mapRef.current = map;
    markerRef.current = marker;

    setTimeout(() => map.invalidateSize(), 150);

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    }
  }, [lat, lng]);

  const jumpTo = (nextLat: number, nextLng: number, zoom = 14) => {
    onChange({ lat: Number(nextLat.toFixed(6)), lng: Number(nextLng.toFixed(6)) });
    mapRef.current?.setView([nextLat, nextLng], zoom, { animate: true });
  };

  const handleLocateMe = () => {
    setGeoMessage(null);
    if (!navigator.geolocation) {
      setGeoMessage('Brauzeriniz yerləşmə təyinini dəstəkləmir.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        jumpTo(pos.coords.latitude, pos.coords.longitude, 16);
      },
      () => {
        setGeoMessage('Yerləşmə icazəsi verilmədi. Xəritəyə klikləyərək əl ilə seçin.');
      }
    );
  };

  const googleMapsLink = `https://maps.google.com/?q=${lat},${lng}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${lat}, ${lng}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {AZERBAIJAN_CITIES.map((city) => (
            <button
              key={city.name}
              type="button"
              onClick={() => jumpTo(city.lat, city.lng, city.zoom)}
              className="cursor-pointer rounded-lg border border-[#2A3142] bg-[#0E1016] px-3 py-1.5 text-xs font-medium text-[#CBD2E4] hover:border-[#22D3EE]/60 hover:text-white transition-colors"
            >
              {city.name}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleLocateMe}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#22D3EE]/40 bg-[#22D3EE]/10 px-3 py-1.5 text-xs font-medium text-[#67E8F9] hover:bg-[#22D3EE]/20 transition-colors"
        >
          <LocateFixed className="h-3.5 w-3.5" />
          Mənim yerim
        </button>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-[#2A3142]">
        <div ref={containerRef} className="h-[340px] w-full z-0" />
        {tileError && (
          <div className="pointer-events-none absolute inset-x-3 bottom-3 rounded-lg border border-amber-400/40 bg-[#0E1016]/90 px-3 py-2 text-xs text-amber-200">
            Xəritə şəkilləri yüklənmədi — aşağıdakı koordinat xanalarından da dəqiq konumu daxil edə bilərsiniz.
          </div>
        )}
      </div>

      {geoMessage && <p className="text-xs text-amber-300">{geoMessage}</p>}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs text-[#9BA3B8]">Enlik (Latitude)</label>
          <input
            type="number"
            step="0.0001"
            value={lat}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              if (!Number.isNaN(val)) {
                onChange({ lat: Number(val.toFixed(6)), lng });
              }
            }}
            className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3 py-2 font-mono text-xs text-white tabular-nums focus:border-[#22D3EE] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#9BA3B8]">Uzunluq (Longitude)</label>
          <input
            type="number"
            step="0.0001"
            value={lng}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              if (!Number.isNaN(val)) {
                onChange({ lat, lng: Number(val.toFixed(6)) });
              }
            }}
            className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3 py-2 font-mono text-xs text-white tabular-nums focus:border-[#22D3EE] focus:outline-none"
          />
        </div>
        <div className="flex flex-col justify-end">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex h-[34px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#2A3142] bg-[#0E1016] px-3 text-xs font-medium text-[#D6DCEB] hover:border-[#22D3EE]/60 hover:text-white transition-colors"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Koordinat kopyalandı
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Koordinatı kopyala
              </>
            )}
          </button>
        </div>
      </div>

      <p className="flex items-center gap-1.5 text-xs text-[#9BA3B8]">
        <MapPin className="h-3.5 w-3.5 text-[#22D3EE] shrink-0" />
        <span className="truncate">
          Xəritə linki:{' '}
          <a
            href={googleMapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[#67E8F9] hover:underline"
          >
            {googleMapsLink}
          </a>
        </span>
      </p>
    </div>
  );
}
