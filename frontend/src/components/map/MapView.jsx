import { MapContainer, TileLayer } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import './leafletIconFix'

/**
 * Shared Leaflet map wrapper (OpenStreetMap tiles — no API key required).
 * Compose markers/polylines as children (see MechanicMarker, RoutePolyline).
 */
export default function MapView({ center, zoom = 14, className = 'h-80 w-full', children, ...props }) {
  return (
    <div className={`overflow-hidden rounded-stadium ${className}`}>
      <MapContainer center={center} zoom={zoom} scrollWheelZoom className="h-full w-full" {...props}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {children}
      </MapContainer>
    </div>
  )
}
