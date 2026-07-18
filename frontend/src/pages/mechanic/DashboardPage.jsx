import { Link } from 'react-router-dom'
import { useMechanicProfile, useUpdateMechanicProfile } from '../../hooks/useProfile'
import { useAcceptBooking, useBookings, useIncomingBookings, useRejectBooking } from '../../hooks/useBooking'
import EyebrowLabel from '../../components/ui/EyebrowLabel'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import StatusBadge from '../../components/ui/StatusBadge'
import Skeleton from '../../components/ui/Skeleton'

const ACTIVE_STATUSES = new Set(['ACCEPTED', 'ON_THE_WAY', 'ARRIVED', 'STARTED'])

export default function MechanicDashboardPage() {
  const { data: profile, isLoading: profileLoading } = useMechanicProfile()
  const updateProfile = useUpdateMechanicProfile()
  const { data: incoming, isLoading: incomingLoading } = useIncomingBookings()
  const { data: bookings } = useBookings()
  const acceptBooking = useAcceptBooking()
  const rejectBooking = useRejectBooking()

  const activeJobs = bookings?.filter((b) => ACTIVE_STATUSES.has(b.status)) ?? []

  return (
    <div className="flex flex-col gap-6 py-12">
      <div className="flex items-center justify-between">
        <div>
          <EyebrowLabel>Mechanic</EyebrowLabel>
          <h2 className="mt-2">Incoming requests</h2>
        </div>
        {!profileLoading && (
          <Button
            variant={profile.is_available ? 'primary' : 'secondary'}
            onClick={() => updateProfile.mutate({ is_available: !profile.is_available })}
            disabled={updateProfile.isPending || profile.verification_status !== 'APPROVED'}
          >
            {profile.is_available ? 'Online' : 'Go online'}
          </Button>
        )}
      </div>

      {!profileLoading && profile.verification_status !== 'APPROVED' && (
        <p className="text-status-pending text-sm">
          Your account is pending admin verification — you'll be able to go online once approved.
        </p>
      )}

      {activeJobs.length > 0 && (
        <div>
          <h3 className="mb-3">Active jobs</h3>
          <div className="flex flex-col gap-3">
            {activeJobs.map((job) => (
              <Link key={job.id} to={`/mechanic/jobs/${job.id}`}>
                <Card elevated className="flex items-center justify-between p-5!">
                  <div>
                    <h3 className="text-base">{job.service_detail.name}</h3>
                    <p className="text-slate text-sm">{job.pickup_address || `${job.pickup_lat}, ${job.pickup_lng}`}</p>
                  </div>
                  <StatusBadge status={job.status} />
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="mb-3">Available nearby</h3>
        {incomingLoading ? (
          <Skeleton className="h-32" />
        ) : incoming?.length ? (
          <div className="flex flex-col gap-3">
            {incoming.map((job) => (
              <Card key={job.id} elevated className="flex items-center justify-between">
                <div>
                  <h3 className="text-base">{job.service_detail.name}</h3>
                  <p className="text-slate text-sm">{job.description}</p>
                  <p className="text-slate text-sm">${job.final_price}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="md" onClick={() => acceptBooking.mutate(job.id)} disabled={acceptBooking.isPending}>
                    Accept
                  </Button>
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => rejectBooking.mutate(job.id)}
                    disabled={rejectBooking.isPending}
                  >
                    Pass
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-slate">
            {profile?.is_available ? 'No requests nearby right now.' : 'Go online to start receiving requests.'}
          </p>
        )}
      </div>
    </div>
  )
}
