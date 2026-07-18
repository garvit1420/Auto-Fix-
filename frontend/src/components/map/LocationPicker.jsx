import { Marker, useMapEvents } from 'react-leaflet'

/** Invisible event layer — click anywhere on the map to report that lat/lng up. */
export default function LocationPicker({ position, onPick }) {
  useMapEvents({
    click(e) {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng })
    },
  })
  return position ? <Marker position={[position.lat, position.lng]} /> : null
}
