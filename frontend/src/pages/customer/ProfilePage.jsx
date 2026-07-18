import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useCustomerProfile, useUpdateCustomerProfile } from '../../hooks/useProfile'
import EyebrowLabel from '../../components/ui/EyebrowLabel'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import TextField from '../../components/ui/TextField'
import Skeleton from '../../components/ui/Skeleton'

export default function CustomerProfilePage() {
  const { data: profile, isLoading } = useCustomerProfile()
  const updateProfile = useUpdateCustomerProfile()
  const { register, handleSubmit, reset } = useForm()

  useEffect(() => {
    if (profile) reset(profile)
  }, [profile, reset])

  if (isLoading) return <Skeleton className="mt-12 h-64" />

  return (
    <div className="flex flex-col gap-6 py-12">
      <div>
        <EyebrowLabel>Account</EyebrowLabel>
        <h2 className="mt-2">Your profile</h2>
      </div>

      <Card elevated className="max-w-xl">
        <form className="flex flex-col gap-4" onSubmit={handleSubmit((data) => updateProfile.mutate(data))}>
          <div className="grid grid-cols-2 gap-4">
            <TextField label="First name" {...register('first_name')} />
            <TextField label="Last name" {...register('last_name')} />
          </div>
          <TextField label="Email" value={profile?.email} disabled />
          <TextField label="Phone number" {...register('phone_number')} />
          <TextField label="Default address" {...register('default_address')} />
          <Button type="submit" disabled={updateProfile.isPending} className="justify-center">
            {updateProfile.isPending ? 'Saving…' : 'Save changes'}
          </Button>
        </form>
      </Card>
    </div>
  )
}
