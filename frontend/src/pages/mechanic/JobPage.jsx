import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { Marker } from 'react-leaflet'
import { useAdvanceBooking, useBooking, useCancelBooking } from '../../hooks/useBooking'
import useWebSocket from '../../hooks/useWebSocket'
import useGeolocation from '../../hooks/useGeolocation'
import MapView from '../../components/map/MapView'
import PaymentPanel from '../../components/PaymentPanel'
import ReviewPanel from '../../components/ReviewPanel'
import EyebrowLabel from '../../components/ui/EyebrowLabel'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import StatusBadge from '../../components/ui/StatusBadge'
import Skeleton from '../../components/ui/Skeleton'

const NEXT_STEP = {
  ACCEPTED: { step: 'on-the-way', label: "I'm on my way" },
  ON_THE_WAY: { step: 'arrived', label: "I've arrived" },
  ARRIVED: { step: 'start', label: 'Start service' },
  STARTED: { step: 'complete', label: 'Mark complete' },
}

const CANCELLABLE = new Set(['ACCEPTED', 'ON_THE_WAY'])
const ACTIVE_STATUSES = new Set(['ACCEPTED', 'ON_THE_WAY', 'ARRIVED', 'STARTED'])

export default function MechanicJobPage() {
  const { id } = useParams()
  const { data: booking, isLoading } = useBooking(id)
  const advanceBooking = useAdvanceBooking()
  const cancelBooking = useCancelBooking()
  const isActive = ACTIVE_STATUSES.has(booking?.status)
  const { position } = useGeolocation({ watch: isActive })

  const sendMessage = useWebSocket(`/ws/bookings/${id}/`, { enabled: Boolean(booking) && isActive })

  useEffect(() => {
    if (position && isActive) {
      sendMessage({ type: 'location.update', lat: position.lat, lng: position.lng })
    }
  }, [position, isActive, sendMessage])

  if (isLoading || !booking) return <Skeleton className="mt-12 h-64" />

  const next = NEXT_STEP[booking.status]

  return (
    <div className="flex flex-col gap-6 py-12">
      <div className="flex items-center justify-between">
        <div>
          <EyebrowLabel>Active job</EyebrowLabel>
          <h2 className="mt-2">{booking.service_detail.name}</h2>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      <MapView center={[booking.pickup_lat, booking.pickup_lng]} zoom={14} className="h-72 w-full">
        <Marker position={[booking.pickup_lat, booking.pickup_lng]} />
      </MapView>

      <Card elevated className="flex flex-col gap-2">
        <p>
          <span className="text-slate">Vehicle:</span> {booking.vehicle_detail.registration_number} (
          {booking.vehicle_detail.vehicle_type})
        </p>
        {booking.description && (
          <p>
            <span className="text-slate">Notes:</span> {booking.description}
          </p>
        )}
        <p>
          <span className="text-slate">Pickup:</span> {booking.pickup_address || `${booking.pickup_lat}, ${booking.pickup_lng}`}
        </p>
        <p>
          <span className="text-slate">Price:</span> ${booking.final_price}
        </p>
      </Card>

      {booking.status === 'COMPLETED' && (
        <>
          <PaymentPanel bookingId={booking.id} payable={false} />
          <ReviewPanel bookingId={booking.id} />
        </>
      )}

      <div className="flex gap-3">
        {next && (
          <Button onClick={() => advanceBooking.mutate({ id: booking.id, step: next.step })} disabled={advanceBooking.isPending}>
            {next.label}
          </Button>
        )}
        {CANCELLABLE.has(booking.status) && (
          <Button
            variant="secondary"
            onClick={() => cancelBooking.mutate({ id: booking.id, reason: 'Cancelled by mechanic' })}
            disabled={cancelBooking.isPending}
          >
            Cancel job
          </Button>
        )}
      </div>
    </div>
  )
}
