import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { MapPin } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';

export interface MapMarkerItem {
  id: string;
  title: string;
  subtitle: string;
  lat: number;
  lng: number;
  onSelect?: () => void;
}

interface PropertyMapProps {
  center: { lat: number; lng: number };
  zoom?: number;
  markers: MapMarkerItem[];
  heightClass?: string;
}

function InteractiveMarker({ item }: { item: MapMarkerItem }) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [open, setOpen] = useState(false);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: item.lat, lng: item.lng }}
        title={item.title}
        onClick={() => setOpen(true)}
      >
        <Pin background="#142B45" borderColor="#C5A46D" glyphColor="#C5A46D" scale={1.1} />
      </AdvancedMarker>

      {open && marker && (
        <InfoWindow anchor={marker} maxWidth={240} onCloseClick={() => setOpen(false)}>
          <div className="p-1 text-[#252525]">
            <p className="font-serif text-sm font-semibold text-[#142B45]">{item.title}</p>
            <p className="text-xs text-[#252525]/75 mt-1">{item.subtitle}</p>
            {item.onSelect && (
              <button
                type="button"
                onClick={item.onSelect}
                className="mt-2 text-xs font-medium text-[#142B45] underline hover:text-[#C5A46D] cursor-pointer"
              >
                Open Listing
              </button>
            )}
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function PropertyMap({
  center,
  zoom = 13,
  markers,
  heightClass = 'h-[360px]',
}: PropertyMapProps) {
  const { mapsQuotaExceeded } = useApp();
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() || '';

  if (!apiKey || mapsQuotaExceeded) {
    return (
      <div
        className={`w-full ${heightClass} bg-[#EDEAE2] border border-[#E6E2DA] flex flex-col items-center justify-center p-6 text-center`}
      >
        <MapPin className="w-7 h-7 text-[#142B45] mb-3" />
        <p className="font-serif text-lg text-[#142B45]">
          {markers[0]?.title || 'Location Coordinates'}
        </p>
        <p className="text-sm text-[#252525]/75 mt-1 max-w-md">
          {markers[0]?.subtitle || 'Exact street address verified upon viewing request.'}
        </p>
        <p className="text-xs text-[#252525]/60 mt-3 tabular-nums">
          Coordinates: {center.lat.toFixed(4)}, {center.lng.toFixed(4)}
        </p>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            `${center.lat},${center.lng}`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center px-4 py-2 text-xs font-medium bg-[#142B45] text-white hover:bg-[#1D3B5E]"
        >
          Open in Google Maps
        </a>
      </div>
    );
  }

  return (
    <div className={`w-full ${heightClass} border border-[#E6E2DA] overflow-hidden bg-[#EDEAE2]`}>
      <APIProvider apiKey={apiKey} language="en" region="US" libraries={['marker']}>
        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={center}
          defaultZoom={zoom}
          gestureHandling="cooperative"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          {markers.map((item) => (
            <InteractiveMarker key={item.id} item={item} />
          ))}
        </GoogleMap>
      </APIProvider>
    </div>
  );
}
