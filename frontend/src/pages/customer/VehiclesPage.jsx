import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useCreateVehicle, useDeleteVehicle, useUpdateVehicle, useVehicles } from '../../hooks/useVehicles'
import { VEHICLE_TYPES, FUEL_TYPES } from '../../constants/vehicle'
import EyebrowLabel from '../../components/ui/EyebrowLabel'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Modal from '../../components/ui/Modal'
import TextField from '../../components/ui/TextField'
import Select from '../../components/ui/Select'
import Skeleton from '../../components/ui/Skeleton'
import Pill from '../../components/ui/Pill'

function VehicleForm({ onSubmit, isPending }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm()

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols-2 gap-4">
        <Select label="Vehicle type" options={VEHICLE_TYPES} {...register('vehicle_type', { required: true })} />
        <Select label="Fuel type" options={FUEL_TYPES} {...register('fuel_type', { required: true })} />
      </div>
      <TextField
        label="Registration number"
        error={errors.registration_number?.message}
        {...register('registration_number', { required: 'Required' })}
      />
      <div className="grid grid-cols-2 gap-4">
        <TextField label="Make" {...register('make')} />
        <TextField label="Model" {...register('model')} />
      </div>
      <TextField label="Year" type="number" {...register('year')} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...register('is_default')} />
        Set as default vehicle
      </label>
      <Button type="submit" disabled={isPending} className="justify-center">
        {isPending ? 'Saving…' : 'Save vehicle'}
      </Button>
    </form>
  )
}

export default function VehiclesPage() {
  const [modalOpen, setModalOpen] = useState(false)
  const { data: vehicles, isLoading } = useVehicles()
  const createVehicle = useCreateVehicle()
  const updateVehicle = useUpdateVehicle()
  const deleteVehicle = useDeleteVehicle()

  const handleCreate = (data) =>
    createVehicle.mutate(
      { ...data, year: data.year ? Number(data.year) : null },
      { onSuccess: () => setModalOpen(false) },
    )

  return (
    <div className="flex flex-col gap-6 py-12">
      <div className="flex items-center justify-between">
        <div>
          <EyebrowLabel>Garage</EyebrowLabel>
          <h2 className="mt-2">Your vehicles</h2>
        </div>
        <Button onClick={() => setModalOpen(true)}>Add vehicle</Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      ) : vehicles?.length ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {vehicles.map((vehicle) => (
            <Card key={vehicle.id} elevated className="flex flex-col gap-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3>{vehicle.registration_number}</h3>
                  <p className="text-slate text-sm">
                    {vehicle.make} {vehicle.model} {vehicle.year ? `· ${vehicle.year}` : ''}
                  </p>
                </div>
                {vehicle.is_default && <Pill>Default</Pill>}
              </div>
              <div className="flex gap-2">
                {!vehicle.is_default && (
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => updateVehicle.mutate({ id: vehicle.id, is_default: true })}
                  >
                    Set default
                  </Button>
                )}
                <Button variant="ghost" size="md" onClick={() => deleteVehicle.mutate(vehicle.id)}>
                  Remove
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-slate">No vehicles yet — add one to start requesting service.</p>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add a vehicle">
        <VehicleForm onSubmit={handleCreate} isPending={createVehicle.isPending} />
      </Modal>
    </div>
  )
}
