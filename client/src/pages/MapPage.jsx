import { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.heat';
import { api } from '../api';
import { formatNightPrice } from '../format';

/** Default view: India overview */
const INDIA_CENTER = [20.5937, 78.9629]; // Leaflet uses [lat, lng]
const INDIA_ZOOM = 5;

/** 
 * Component to handle heatmap layer and bounds fitting
 */
function MapEffects({ geoData }) {
  const map = useMap();
  const heatLayerRef = useRef(null);

  useEffect(() => {
    if (!geoData || !geoData.features) return;

    const points = geoData.features
      .filter(f => f.geometry?.coordinates?.length === 2)
      .map(f => {
        const [lng, lat] = f.geometry.coordinates;
        // Heatmap expects [lat, lng, intensity]
        // Intensity based on price (normalized roughly)
        const intensity = Math.min(f.properties.price / 25000, 1);
        return [lat, lng, intensity];
      });

    if (points.length > 0) {
      // Remove old layer if exists
      if (heatLayerRef.current) {
        map.removeLayer(heatLayerRef.current);
      }

      // Add heatmap layer
      heatLayerRef.current = L.heatLayer(points, {
        radius: 25,
        blur: 15,
        maxZoom: 10,
        gradient: {
          0.35: '#a8e6a8',
          0.65: '#ff9933',
          1.0: '#138808'
        }
      }).addTo(map);

      // Fit bounds to points
      const bounds = L.latLngBounds(points.map(p => [p[0], p[1]]));
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [geoData, map]);

  return null;
}

export default function MapPage() {
  const [geoData, setGeoData] = useState(null);
  const [err, setErr] = useState('');
  const [hint, setHint] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const data = await api.heatmap();
        if (!data.features?.length) {
          setHint('No listings with coordinates. Add lat/lng on listings or seed data with coordinates.');
        } else {
          setGeoData(data);
        }
      } catch (e) {
        setErr(e.message);
      }
    })();
  }, []);

  return (
    <div className="page map-page">
      <h1>Price heatmap</h1>
      <p className="muted">
        Leaflet-powered map. Warmer colors = higher nightly rates.
      </p>
      
      {err && <p className="error-banner">{err}</p>}
      {hint && <p className="muted">{hint}</p>}

      <div className="map-canvas" style={{ height: '600px', width: '100%', borderRadius: '8px', overflow: 'hidden' }}>
        <MapContainer 
          center={INDIA_CENTER} 
          zoom={INDIA_ZOOM} 
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {geoData && <MapEffects geoData={geoData} />}

          {geoData?.features?.map((f) => {
            const [lng, lat] = f.geometry.coordinates;
            return (
              <CircleMarker 
                key={f.properties.id}
                center={[lat, lng]}
                radius={6}
                pathOptions={{
                  fillColor: '#ff385c',
                  color: '#fff',
                  weight: 1,
                  fillOpacity: 0.8
                }}
              >
                <Popup>
                  <div style={{ padding: '4px' }}>
                    <strong>{f.properties.title}</strong><br/>
                    {formatNightPrice(f.properties.price, f.properties.currency)}/night<br/>
                    <span className="muted small">{f.properties.location}</span>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}
