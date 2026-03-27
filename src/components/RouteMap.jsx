import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default leaflet icon missing marker issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const ROUTES = [
  { label: '18 jan 2026', file: 'Buiten Rennen-Route-20260118_123124.gpx' },
  { label: '23 jan 2026', file: 'Buiten Rennen-Route-20260123_094716.gpx' },
  { label: '30 jan 2026', file: 'Buiten Rennen-Route-20260130_074756.gpx' },
  { label: '7 feb 2026', file: 'Buiten Rennen-Route-20260207_091158.gpx' },
  { label: '4 mrt 2026', file: 'Buiten Rennen-Route-20260304_071054.gpx' },
  { label: '6 mrt 2026', file: 'Buiten Rennen-Route-20260306_071538.gpx' },
  { label: '15 mrt 2026', file: 'Buiten Rennen-Route-20260315_151830.gpx' },
  { label: '20 mrt 2026', file: 'Buiten Rennen-Route-20260320_071035.gpx' },
  { label: '27 mrt 2026', file: 'Buiten Rennen-Route-20260327_064350.gpx' },
];

function parseGPX(xmlText) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, 'application/xml');
  const trkpts = doc.querySelectorAll('trkpt');
  const coords = [];
  trkpts.forEach((pt) => {
    const lat = parseFloat(pt.getAttribute('lat'));
    const lon = parseFloat(pt.getAttribute('lon'));
    if (!isNaN(lat) && !isNaN(lon)) coords.push([lat, lon]);
  });
  return coords;
}

function FitBounds({ coords }) {
  const map = useMap();
  useEffect(() => {
    if (coords && coords.length > 1) {
      const bounds = L.latLngBounds(coords);
      map.fitBounds(bounds, { padding: [24, 24] });
    }
  }, [coords, map]);
  return null;
}

export default function RouteMap() {
  const [selectedIdx, setSelectedIdx] = useState(ROUTES.length - 1);
  const [coords, setCoords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const route = ROUTES[selectedIdx];
    if (!route) return;
    setLoading(true);
    setError(null);
    fetch(`/routes/${encodeURIComponent(route.file)}`)
      .then((r) => {
        if (!r.ok) throw new Error('Route niet gevonden');
        return r.text();
      })
      .then((xml) => {
        const parsed = parseGPX(xml);
        setCoords(parsed);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [selectedIdx]);

  const center = coords.length > 0 ? coords[Math.floor(coords.length / 2)] : [52.3676, 4.9041];

  return (
    <div
      className="rounded-xl border p-5 md:p-6"
      style={{ background: '#12151e', borderColor: '#1e2130' }}
    >
      {/* Route selector */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {ROUTES.map((r, i) => (
          <button
            key={r.file}
            onClick={() => setSelectedIdx(i)}
            className="px-2 py-1 rounded text-xs font-medium transition-all"
            style={{
              background: selectedIdx === i ? '#f97316' : '#1e2130',
              color: selectedIdx === i ? '#fff' : '#94a3b8',
              border: selectedIdx === i ? '1px solid #f97316' : '1px solid #2d3148',
            }}
          >
            {r.label}
          </button>
        ))}
      </div>

      {/* Map */}
      <div
        className="rounded-lg overflow-hidden"
        style={{ height: '320px', border: '1px solid #1e2130' }}
      >
        {loading && (
          <div
            className="flex items-center justify-center h-full"
            style={{ background: '#0a0b0f', color: '#64748b', fontSize: '14px' }}
          >
            Route laden…
          </div>
        )}
        {error && (
          <div
            className="flex items-center justify-center h-full"
            style={{ background: '#0a0b0f', color: '#ef4444', fontSize: '14px' }}
          >
            {error}
          </div>
        )}
        {!loading && !error && (
          <MapContainer
            center={center}
            zoom={13}
            style={{ height: '100%', width: '100%', background: '#0a0b0f' }}
            zoomControl={true}
          >
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>'
            />
            {coords.length > 1 && (
              <>
                <Polyline
                  positions={coords}
                  pathOptions={{ color: '#f97316', weight: 3, opacity: 0.9 }}
                />
                <FitBounds coords={coords} />
              </>
            )}
          </MapContainer>
        )}
      </div>

      {/* Info */}
      {coords.length > 0 && (
        <p className="text-xs mt-2" style={{ color: '#374151' }}>
          {coords.length} GPS punten &bull; {ROUTES[selectedIdx]?.label}
        </p>
      )}
    </div>
  );
}
