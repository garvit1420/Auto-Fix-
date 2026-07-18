import { useForm } from 'react-hook-form'
import { useParams } from 'react-router-dom'
import { useConfirmPasswordReset } from '../../hooks/useAuth'
import TextField from '../../components/ui/TextField'
import Button from '../../components/ui/Button'
import EyebrowLabel from '../../components/ui/EyebrowLabel'

export default function ResetPasswordPage() {
  const { uid, token } = useParams()
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm()
  const confirmReset = useConfirmPasswordReset()

  const onSubmit = (data) => confirmReset.mutate({ uid, token, new_password: data.new_password })

  return (
    <div className="flex flex-col gap-6">
      <div>
        <EyebrowLabel>Account recovery</EyebrowLabel>
        <h2 className="mt-2">Set a new password</h2>
      </div>

      <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
        <TextField
          label="New password"
          type="password"
          autoComplete="new-password"
          error={errors.new_password?.message}
          {...register('new_password', {
            required: 'Password is required',
            minLength: { value: 8, message: 'At least 8 characters' },
          })}
        />
        <TextField
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          error={errors.confirm_password?.message}
          {...register('confirm_password', {
            required: 'Please confirm your password',
            validate: (value) => value === watch('new_password') || 'Passwords do not match',
          })}
        />
        <Button type="submit" size="lg" disabled={confirmReset.isPending} className="justify-center">
          {confirmReset.isPending ? 'Updating…' : 'Update password'}
        </Button>
      </form>
    </div>
  )
}
