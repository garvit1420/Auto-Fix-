import { useMutation } from '@tanstack/react-query'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import * as authApi from '../services/api/auth'
import { logout as logoutAction, setCredentials } from '../store/redux/authSlice'
import { ROLE_HOME_ROUTE } from '../constants/roles'
import { useToast } from '../context/ToastContext'

function useAuthSuccess() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  return (data) => {
    dispatch(setCredentials({ user: data.user, accessToken: data.access, refreshToken: data.refresh }))
    navigate(ROLE_HOME_ROUTE[data.user.role] ?? '/', { replace: true })
  }
}

export function useLogin() {
  const onSuccess = useAuthSuccess()
  const { push } = useToast()
  return useMutation({
    mutationFn: authApi.login,
    onSuccess,
    onError: () =>
      push({ title: 'Login failed', message: 'Check your email and password and try again.', tone: 'error' }),
  })
}

export function useRegisterCustomer() {
  const { push } = useToast()
  const loginMutation = useLogin()
  return useMutation({
    mutationFn: authApi.registerCustomer,
    onSuccess: (_data, variables) => {
      push({ title: 'Account created', message: 'Welcome to Auto Fix!', tone: 'success' })
      loginMutation.mutate({ email: variables.email, password: variables.password })
    },
    onError: (error) => {
      const detail = error?.response?.data?.email?.[0] || 'Could not create your account.'
      push({ title: 'Registration failed', message: detail, tone: 'error' })
    },
  })
}

export function useRegisterMechanic() {
  const { push } = useToast()
  const loginMutation = useLogin()
  return useMutation({
    mutationFn: authApi.registerMechanic,
    onSuccess: (_data, variables) => {
      push({ title: 'Account created', message: 'Welcome to Auto Fix!', tone: 'success' })
      loginMutation.mutate({ email: variables.email, password: variables.password })
    },
    onError: (error) => {
      const detail = error?.response?.data?.email?.[0] || 'Could not create your account.'
      push({ title: 'Registration failed', message: detail, tone: 'error' })
    },
  })
}

export function useRequestPasswordReset() {
  return useMutation({ mutationFn: authApi.requestPasswordReset })
}

export function useConfirmPasswordReset() {
  const navigate = useNavigate()
  const { push } = useToast()
  return useMutation({
    mutationFn: authApi.confirmPasswordReset,
    onSuccess: () => {
      push({ title: 'Password updated', message: 'You can now sign in.', tone: 'success' })
      navigate('/login', { replace: true })
    },
    onError: () =>
      push({ title: 'Reset failed', message: 'That reset link is invalid or has expired.', tone: 'error' }),
  })
}

export function useLogout() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const refreshToken = useSelector((s) => s.auth.refreshToken)
  return () => {
    if (refreshToken) authApi.logoutRequest(refreshToken).catch(() => {})
    dispatch(logoutAction())
    navigate('/login', { replace: true })
  }
}
