import { Link } from 'react-router-dom'
import { useBookings } from '../../hooks/useBooking'
import EyebrowLabel from '../../components/ui/EyebrowLabel'
import Card from '../../components/ui/Card'
import StatusBadge from '../../components/ui/StatusBadge'
import Skeleton from '../../components/ui/Skeleton'

export default function BookingsPage() {
  const { data: bookings, isLoading } = useBookings()

  return (
    <div className="flex flex-col gap-6 py-12">
      <div>
        <EyebrowLabel>History</EyebrowLabel>
        <h2 className="mt-2">Your bookings</h2>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : bookings?.length ? (
        <div className="flex flex-col gap-3">
          {bookings.map((booking) => (
            <Link key={booking.id} to={`/customer/bookings/${booking.id}`}>
              <Card elevated className="flex items-center justify-between p-5!">
                <div>
                  <h3 className="text-base">{booking.service_detail.name}</h3>
                  <p className="text-slate text-sm">
                    {booking.vehicle_detail.registration_number} · {new Date(booking.created_at).toLocaleString()}
                  </p>
                </div>
                <StatusBadge status={booking.status} />
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-slate">No bookings yet — request a service from the home screen.</p>
      )}
    </div>
  )
}
