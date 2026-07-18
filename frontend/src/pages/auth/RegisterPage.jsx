import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { useRegisterCustomer, useRegisterMechanic } from '../../hooks/useAuth'
import { ROLES } from '../../constants/roles'
import TextField from '../../components/ui/TextField'
import Button from '../../components/ui/Button'
import EyebrowLabel from '../../components/ui/EyebrowLabel'

const TABS = [
  { role: ROLES.CUSTOMER, label: 'Customer' },
  { role: ROLES.MECHANIC, label: 'Mechanic' },
]

export default function RegisterPage() {
  const [role, setRole] = useState(ROLES.CUSTOMER)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm()

  const registerCustomer = useRegisterCustomer()
  const registerMechanic = useRegisterMechanic()
  const mutation = role === ROLES.CUSTOMER ? registerCustomer : registerMechanic

  const onSubmit = (data) => mutation.mutate(data)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <EyebrowLabel>Create account</EyebrowLabel>
        <h2 className="mt-2">Join Auto Fix</h2>
      </div>

      <div className="rounded-pill bg-cream dark:bg-ink flex p-1">
        {TABS.map((tab) => (
          <button
            key={tab.role}
            type="button"
            onClick={() => {
              setRole(tab.role)
              reset()
            }}
            className={`flex-1 rounded-pill px-4 py-2 text-sm font-medium transition ${
              role === tab.role ? 'bg-ink text-cream dark:bg-cream dark:text-ink' : 'text-slate'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-2 gap-4">
          <TextField label="First name" error={errors.first_name?.message} {...register('first_name', { required: 'Required' })} />
          <TextField label="Last name" {...register('last_name')} />
        </div>
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email', { required: 'Email is required' })}
        />
        <TextField label="Phone number" {...register('phone_number')} />
        <TextField
          label="Password"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'At least 8 characters' } })}
        />

        {role === ROLES.MECHANIC && (
          <>
            <TextField label="Garage name" {...register('garage_name')} />
            <TextField label="Garage address" {...register('garage_address')} />
          </>
        )}

        <Button type="submit" size="lg" disabled={mutation.isPending} className="justify-center">
          {mutation.isPending ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <p className="text-slate text-center text-sm">
        Already have an account?{' '}
        <Link to="/login" className="text-ink dark:text-cream font-medium hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
