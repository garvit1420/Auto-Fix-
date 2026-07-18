import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { useLogin } from '../../hooks/useAuth'
import TextField from '../../components/ui/TextField'
import Button from '../../components/ui/Button'
import EyebrowLabel from '../../components/ui/EyebrowLabel'

export default function LoginPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm()
  const login = useLogin()

  return (
    <div className="flex flex-col gap-6">
      <div>
        <EyebrowLabel>Sign in</EyebrowLabel>
        <h2 className="mt-2">Welcome back</h2>
      </div>

      <form className="flex flex-col gap-4" onSubmit={handleSubmit((data) => login.mutate(data))}>
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email', { required: 'Email is required' })}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password', { required: 'Password is required' })}
        />
        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-slate text-sm hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" size="lg" disabled={login.isPending} className="justify-center">
          {login.isPending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      <p className="text-slate text-center text-sm">
        New to Auto Fix?{' '}
        <Link to="/register" className="text-ink dark:text-cream font-medium hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  )
}
