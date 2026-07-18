import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import useGeolocation from '../../hooks/useGeolocation'
import { useNearbyMechanics } from '../../hooks/useNearbyMechanics'
import { useServiceCatalog } from '../../hooks/useServices'
import { useVehicles } from '../../hooks/useVehicles'
import { useCreateBooking } from '../../hooks/useBooking'
import MapView from '../../components/map/MapView'
import MechanicMarker from '../../components/map/MechanicMarker'
import LocationPicker from '../../components/map/LocationPicker'
import EyebrowLabel from '../../components/ui/EyebrowLabel'
import Card from '../../components/ui/Card'
import Pill from '../../components/ui/Pill'
import Select from '../../components/ui/Select'
import Skeleton from '../../components/ui/Skeleton'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import TextField from '../../components/ui/TextField'

const FALLBACK_CENTER = { lat: 12.9716, lng: 77.5946 } // used only until the user picks a location

function RequestServiceForm({ services, vehicles, defaultServiceId, position, onSuccess }) {
  const { register, handleSubmit } = useForm({ defaultValues: { service: defaultServiceId || '' } })
  const createBooking = useCreateBooking()

  const onSubmit = (data) =>
    createBooking.mutate(
      {
        service: Number(data.service),
        vehicle: Number(data.vehicle),
        description: data.description,
        pickup_lat: position.lat,
        pickup_lng: position.lng,
      },
      { onSuccess: (booking) => onSuccess(booking.id) },
    )

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
      <Select label="Service needed" options={services.map((s) => ({ value: s.id, label: s.name }))} {...register('service', { required: true })} />
      {vehicles?.length ? (
        <Select label="Vehicle" options={vehicles.map((v) => ({ value: v.id, label: `${v.registration_number}` }))} {...register('vehicle', { required: true })} />
      ) : (
        <p className="text-status-cancelled text-sm">Add a vehicle first from the Vehicles page.</p>
      )}
      <TextField label="Describe the issue" {...register('description')} />
      <Button type="submit" disabled={createBooking.isPending || !vehicles?.length} className="justify-center">
        {createBooking.isPending ? 'Sending request…' : 'Request service'}
      </Button>
    </form>
  )
}

export default function CustomerHomePage() {
  const { position, loading: locating, error: locationError } = useGeolocation()
  const [manualPosition, setManualPosition] = useState(null)
  const [serviceId, setServiceId] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const { data: services } = useServiceCatalog()
  const { data: vehicles } = useVehicles()
  const navigate = useNavigate()

  const activePosition = manualPosition ?? position ?? (locating ? null : FALLBACK_CENTER)

  const { data: mechanics, isLoading: searching } = useNearbyMechanics({
    lat: activePosition?.lat,
    lng: activePosition?.lng,
    serviceId: serviceId || undefined,
  })

  return (
    <div className="flex flex-col gap-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <EyebrowLabel>Nearby mechanics</EyebrowLabel>
          <h2 className="mt-2">Find help near you</h2>
        </div>
        <div className="flex items-end gap-3">
          <Select
            label="Filter by service"
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
            options={[{ value: '', label: 'All services' }, ...(services ?? []).map((s) => ({ value: s.id, label: s.name }))]}
          />
          <Button onClick={() => setModalOpen(true)}>Request service</Button>
        </div>
      </div>

      {locationError && !manualPosition && (
        <p className="text-status-pending text-sm">
          Couldn't access your location automatically — click anywhere on the map to set it manually.
        </p>
      )}

      {activePosition ? (
        <MapView center={[activePosition.lat, activePosition.lng]} zoom={13} className="h-96 w-full">
          <LocationPicker position={manualPosition} onPick={setManualPosition} />
          {mechanics?.map((mechanic) => (
            <MechanicMarker key={mechanic.id} mechanic={mechanic} />
          ))}
        </MapView>
      ) : (
        <Skeleton className="h-96 w-full" />
      )}

      <div>
        <h3 className="mb-4">{mechanics?.length ?? 0} mechanic(s) nearby</h3>
        {searching ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-40" />
            <Skeleton className="h-40" />
            <Skeleton className="h-40" />
          </div>
        ) : mechanics?.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {mechanics.map((mechanic) => (
              <Card key={mechanic.id} elevated className="flex flex-col gap-2">
                <h3>{mechanic.name}</h3>
                {mechanic.garage_name && <p className="text-slate text-sm">{mechanic.garage_name}</p>}
                <p className="text-sm">
                  {mechanic.distance_km?.toFixed(1)} km away
                  {mechanic.rating_count > 0 && ` · ${mechanic.rating_avg}★ (${mechanic.rating_count})`}
                </p>
                <div className="flex flex-wrap gap-2">
                  {mechanic.services_offered.map((slug) => (
                    <Pill key={slug} className="text-xs">
                      {slug.replaceAll('-', ' ')}
                    </Pill>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-slate">No available mechanics nearby right now — try a wider search or check back soon.</p>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Request roadside service">
        {services && activePosition && (
          <RequestServiceForm
            services={services}
            vehicles={vehicles}
            defaultServiceId={serviceId}
            position={activePosition}
            onSuccess={(id) => {
              setModalOpen(false)
              navigate(`/customer/bookings/${id}`)
            }}
          />
        )}
      </Modal>
    </div>
  )
}
