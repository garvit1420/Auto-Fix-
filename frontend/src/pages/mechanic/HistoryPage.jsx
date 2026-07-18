import { useBookings } from '../../hooks/useBooking'
import EyebrowLabel from '../../components/ui/EyebrowLabel'
import Card from '../../components/ui/Card'
import StatusBadge from '../../components/ui/StatusBadge'
import Skeleton from '../../components/ui/Skeleton'

const DONE_STATUSES = new Set(['COMPLETED', 'CANCELLED'])

export default function MechanicHistoryPage() {
  const { data: bookings, isLoading } = useBookings()
  const done = bookings?.filter((b) => DONE_STATUSES.has(b.status)) ?? []

  return (
    <div className="flex flex-col gap-6 py-12">
      <div>
        <EyebrowLabel>History</EyebrowLabel>
        <h2 className="mt-2">Completed jobs</h2>
      </div>

      {isLoading ? (
        <Skeleton className="h-40" />
      ) : done.length ? (
        <div className="flex flex-col gap-3">
          {done.map((job) => (
            <Card key={job.id} elevated className="flex items-center justify-between p-5!">
              <div>
                <h3 className="text-base">{job.service_detail.name}</h3>
                <p className="text-slate text-sm">
                  {job.vehicle_detail.registration_number} · {new Date(job.created_at).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm">${job.final_price}</span>
                <StatusBadge status={job.status} />
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-slate">No completed jobs yet.</p>
      )}
    </div>
  )
}
