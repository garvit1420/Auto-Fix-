import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useMechanicProfile, useUpdateMechanicProfile, useUploadMechanicDocument } from '../../hooks/useProfile'
import { useServiceCatalog } from '../../hooks/useServices'
import { DOCUMENT_TYPES } from '../../constants/documentTypes'
import EyebrowLabel from '../../components/ui/EyebrowLabel'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import TextField from '../../components/ui/TextField'
import Select from '../../components/ui/Select'
import Skeleton from '../../components/ui/Skeleton'
import Pill from '../../components/ui/Pill'

const VERIFICATION_LABEL = { PENDING: 'Pending review', APPROVED: 'Approved', REJECTED: 'Rejected' }
const VERIFICATION_TONE_CLASS = {
  PENDING: 'text-status-pending',
  APPROVED: 'text-status-done',
  REJECTED: 'text-status-cancelled',
}

function VerificationStatusBadge({ status }) {
  return <Pill className={VERIFICATION_TONE_CLASS[status]}>{VERIFICATION_LABEL[status] ?? status}</Pill>
}

export default function MechanicProfilePage() {
  const { data: profile, isLoading } = useMechanicProfile()
  const { data: services } = useServiceCatalog()
  const updateProfile = useUpdateMechanicProfile()
  const uploadDocument = useUploadMechanicDocument()
  const { register, handleSubmit, reset } = useForm()
  const [docType, setDocType] = useState(DOCUMENT_TYPES[0].value)
  const fileInputRef = useRef(null)

  useEffect(() => {
    if (profile) reset(profile)
  }, [profile, reset])

  if (isLoading) return <Skeleton className="mt-12 h-64" />

  const onSubmit = (data) =>
    updateProfile.mutate({
      ...data,
      years_experience: Number(data.years_experience) || 0,
      service_radius_km: Number(data.service_radius_km) || 15,
    })

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    uploadDocument.mutate({ docType, file })
    fileInputRef.current.value = ''
  }

  return (
    <div className="flex flex-col gap-6 py-12">
      <div className="flex items-center justify-between">
        <div>
          <EyebrowLabel>Account</EyebrowLabel>
          <h2 className="mt-2">Garage profile</h2>
        </div>
        <VerificationStatusBadge status={profile.verification_status} />
      </div>

      <Card elevated className="max-w-xl">
        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-2 gap-4">
            <TextField label="First name" {...register('first_name')} />
            <TextField label="Last name" {...register('last_name')} />
          </div>
          <TextField label="Email" value={profile.email} disabled />
          <TextField label="Phone number" {...register('phone_number')} />
          <TextField label="Garage name" {...register('garage_name')} />
          <TextField label="Garage address" {...register('garage_address')} />
          <TextField label="Bio" {...register('bio')} />
          <div className="grid grid-cols-2 gap-4">
            <TextField label="Years of experience" type="number" {...register('years_experience')} />
            <TextField label="Service radius (km)" type="number" {...register('service_radius_km')} />
          </div>
          <Button type="submit" disabled={updateProfile.isPending} className="justify-center">
            {updateProfile.isPending ? 'Saving…' : 'Save changes'}
          </Button>
        </form>
      </Card>

      <Card elevated className="max-w-xl">
        <h3 className="mb-4">Verification documents</h3>
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <Select label="Document type" options={DOCUMENT_TYPES} value={docType} onChange={(e) => setDocType(e.target.value)} />
          <Button
            variant="secondary"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadDocument.isPending}
          >
            {uploadDocument.isPending ? 'Uploading…' : 'Upload document'}
          </Button>
          <input ref={fileInputRef} type="file" accept="image/*,application/pdf" className="hidden" onChange={handleFileChange} />
        </div>
        <div className="flex flex-col gap-2">
          {profile.documents.length === 0 && <p className="text-slate text-sm">No documents uploaded yet.</p>}
          {profile.documents.map((doc) => (
            <div key={doc.id} className="border-ink/10 flex items-center justify-between rounded-btn border px-4 py-2">
              <span className="text-sm">{DOCUMENT_TYPES.find((t) => t.value === doc.doc_type)?.label}</span>
              <Pill className={doc.verified ? 'text-status-done' : 'text-status-pending'}>
                {doc.verified ? 'Verified' : 'Pending review'}
              </Pill>
            </div>
          ))}
        </div>
      </Card>

      {services?.length > 0 && (
        <Card elevated className="max-w-xl">
          <h3 className="mb-4">Services offered</h3>
          <div className="flex flex-wrap gap-2">
            {services.map((service) => {
              const active = profile.services_offered.includes(service.id)
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() =>
                    updateProfile.mutate({
                      services_offered: active
                        ? profile.services_offered.filter((id) => id !== service.id)
                        : [...profile.services_offered, service.id],
                    })
                  }
                >
                  <Pill className={active ? 'bg-ink text-cream dark:bg-cream dark:text-ink' : ''}>
                    {service.name}
                  </Pill>
                </button>
              )
            })}
          </div>
        </Card>
      )}
    </div>
  )
}
