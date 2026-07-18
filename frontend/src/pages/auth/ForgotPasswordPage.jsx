import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { useRequestPasswordReset } from '../../hooks/useAuth'
import TextField from '../../components/ui/TextField'
import Button from '../../components/ui/Button'
import EyebrowLabel from '../../components/ui/EyebrowLabel'

export default function ForgotPasswordPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm()
  const requestReset = useRequestPasswordReset()

  return (
    <div className="flex flex-col gap-6">
      <div>
        <EyebrowLabel>Account recovery</EyebrowLabel>
        <h2 className="mt-2">Forgot your password?</h2>
        <p className="text-slate mt-2 text-sm">
          Enter your email and we'll send you a link to reset your password.
        </p>
      </div>

      {requestReset.isSuccess ? (
        <p className="text-status-done text-sm">
          If that email is registered, a reset link has been sent — check your inbox.
        </p>
      ) : (
        <form className="flex flex-col gap-4" onSubmit={handleSubmit((data) => requestReset.mutate(data.email))}>
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email', { required: 'Email is required' })}
          />
          <Button type="submit" size="lg" disabled={requestReset.isPending} className="justify-center">
            {requestReset.isPending ? 'Sending…' : 'Send reset link'}
          </Button>
        </form>
      )}

      <p className="text-slate text-center text-sm">
        <Link to="/login" className="text-ink dark:text-cream font-medium hover:underline">
          Back to sign in
        </Link>
      </p>
    </div>
  )
}
