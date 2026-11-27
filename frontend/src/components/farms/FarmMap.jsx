import React, { useEffect } from 'react';
import L from 'leaflet';
import { CircleMarker, MapContainer, Marker, Polygon, Polyline, TileLayer, useMap, useMapEvents } from 'react-leaflet';

const pointIcon = L.divIcon({ className: 'farm-map-point', html: '<span></span>', iconSize: [18, 18], iconAnchor: [9, 9] });
const gpsIcon = L.divIcon({ className: 'farm-map-gps', html: '<span></span>', iconSize: [22, 22], iconAnchor: [11, 11] });

const RecenterMap = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center?.length === 2) map.setView(center, Math.max(map.getZoom(), 16));
  }, [center, map]);
  return null;
};

const MapClickHandler = ({ enabled, onClick }) => {
  useMapEvents({ click: (event) => enabled && onClick([event.latlng.lat, event.latlng.lng]) });
  return null;
};

const FarmMap = ({ boundary, onBoundaryChange, center, gpsPosition, gpsPath, mode, onMapPoint }) => {
  const positions = boundary.map((point) => [point.latitude, point.longitude]);
  const pathPositions = gpsPath.map((point) => [point.latitude, point.longitude]);
  const mapCenter = center?.length === 2 ? center : [20.5937, 78.9629];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
      <MapContainer center={mapCenter} zoom={6} scrollWheelZoom className="h-[380px] w-full sm:h-[480px]">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <RecenterMap center={center} />
        <MapClickHandler enabled={mode === 'manual'} onClick={onMapPoint} />
        {pathPositions.length > 1 && <Polyline positions={pathPositions} color="#f59e0b" weight={4} dashArray="8 8" />}
        {positions.length > 2 && <Polygon positions={positions} pathOptions={{ color: '#047857', fillColor: '#10b981', fillOpacity: 0.25, weight: 3 }} />}
        {boundary.map((point, index) => (
          <Marker
            key={`${point.latitude}-${point.longitude}-${index}`}
            position={[point.latitude, point.longitude]}
            icon={pointIcon}
            draggable={mode !== 'view'}
            eventHandlers={{ dragend: (event) => {
              const next = event.target.getLatLng();
              if (mode !== 'view') onBoundaryChange(boundary.map((item, itemIndex) => itemIndex === index ? { latitude: next.lat, longitude: next.lng } : item));
            } }}
          />
        ))}
        {gpsPosition && <Marker position={[gpsPosition.latitude, gpsPosition.longitude]} icon={gpsIcon} />}
      </MapContainer>
      <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-white/95 px-3 py-2 text-[11px] font-semibold text-slate-700 shadow-md">
        {mode === 'manual' ? 'Tap the map to add boundary points' : mode === 'gps' ? 'GPS path is being recorded' : 'Drag points to edit the boundary'}
      </div>
    </div>
  );
};

export default FarmMap;