import { Marker, Popup } from 'react-leaflet'

export default function MechanicMarker({ mechanic }) {
  return (
    <Marker position={[mechanic.last_lat, mechanic.last_lng]}>
      <Popup>
        <div className="flex flex-col gap-1">
          <strong>{mechanic.name}</strong>
          {mechanic.garage_name && <span>{mechanic.garage_name}</span>}
          <span>
            {mechanic.distance_km != null ? `${mechanic.distance_km.toFixed(1)} km away` : ''}
            {mechanic.rating_count > 0 ? ` · ${mechanic.rating_avg}★ (${mechanic.rating_count})` : ''}
          </span>
        </div>
      </Popup>
    </Marker>
  )
}
