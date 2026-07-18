import { useCallback, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Marker } from 'react-leaflet'
import { useBooking, useBookingHistory, useCancelBooking } from '../../hooks/useBooking'
import useWebSocket from '../../hooks/useWebSocket'
import { BOOKING_STATUS_LABEL } from '../../constants/bookingStatus'
import MapView from '../../components/map/MapView'
import PaymentPanel from '../../components/PaymentPanel'
import ReviewPanel from '../../components/ReviewPanel'
import EyebrowLabel from '../../components/ui/EyebrowLabel'
import Card from '../../components/ui/Card'
import StatusBadge from '../../components/ui/StatusBadge'
import Button from '../../components/ui/Button'
import Skeleton from '../../components/ui/Skeleton'

const CANCELLABLE = new Set(['PENDING', 'ACCEPTED', 'ON_THE_WAY'])
const ACTIVE_TRACKING_STATUSES = new Set(['ACCEPTED', 'ON_THE_WAY', 'ARRIVED', 'STARTED'])

export default function BookingTrackingPage() {
  const { id } = useParams()
  const { data: booking, isLoading } = useBooking(id)
  const { data: history } = useBookingHistory(id)
  const cancelBooking = useCancelBooking()
  const queryClient = useQueryClient()
  const [mechanicLocation, setMechanicLocation] = useState(null)

  const handleMessage = useCallback(
    (event) => {
      if (event.type === 'booking.status_update') {
        queryClient.setQueryData(['booking', id], event.booking)
        queryClient.invalidateQueries({ queryKey: ['booking', id, 'history'] })
      } else if (event.type === 'booking.location_update') {
        setMechanicLocation({ lat: event.lat, lng: event.lng })
      }
    },
    [queryClient, id],
  )

  useWebSocket(`/ws/bookings/${id}/`, {
    onMessage: handleMessage,
    enabled: Boolean(booking) && ACTIVE_TRACKING_STATUSES.has(booking?.status),
  })

  if (isLoading || !booking) return <Skeleton className="mt-12 h-64" />

  return (
    <div className="flex flex-col gap-6 py-12">
      <div className="flex items-center justify-between">
        <div>
          <EyebrowLabel>Live tracking</EyebrowLabel>
          <h2 className="mt-2">{booking.service_detail.name}</h2>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      <MapView center={[booking.pickup_lat, booking.pickup_lng]} zoom={14} className="h-72 w-full">
        <Marker position={[booking.pickup_lat, booking.pickup_lng]} />
        {mechanicLocation && <Marker position={[mechanicLocation.lat, mechanicLocation.lng]} />}
      </MapView>

      <Card elevated className="flex flex-col gap-2">
        <p>
          <span className="text-slate">Vehicle:</span> {booking.vehicle_detail.registration_number}
        </p>
        {booking.description && (
          <p>
            <span className="text-slate">Notes:</span> {booking.description}
          </p>
        )}
        <p>
          <span className="text-slate">Price:</span> ${booking.final_price}
        </p>
        {booking.mechanic_detail ? (
          <p>
            <span className="text-slate">Mechanic:</span> {booking.mechanic_detail.name}
            {booking.mechanic_detail.garage_name && ` · ${booking.mechanic_detail.garage_name}`}
          </p>
        ) : (
          <p className="text-slate">Waiting for a nearby mechanic to accept…</p>
        )}
      </Card>

      {booking.status === 'COMPLETED' && (
        <>
          <PaymentPanel bookingId={booking.id} payable />
          <ReviewPanel bookingId={booking.id} />
        </>
      )}

      <Card elevated>
        <h3 className="mb-4">Status timeline</h3>
        <div className="flex flex-col gap-3">
          {history?.map((entry, i) => (
            <div key={i} className="flex items-center justify-between text-sm">
              <span>{BOOKING_STATUS_LABEL[entry.to_status] ?? entry.to_status}</span>
              <span className="text-slate">{new Date(entry.changed_at).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </Card>

      {CANCELLABLE.has(booking.status) && (
        <Button
          variant="secondary"
          onClick={() => cancelBooking.mutate({ id: booking.id, reason: 'Cancelled by customer' })}
          disabled={cancelBooking.isPending}
          className="self-start"
        >
          Cancel request
        </Button>
      )}
    </div>
  )
}
