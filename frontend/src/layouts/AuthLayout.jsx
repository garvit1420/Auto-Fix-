import { Outlet } from 'react-router-dom'

export default function AuthLayout() {
  return (
    <div className="bg-cream dark:bg-ink flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-md">
        <p className="mb-8 text-center text-2xl font-medium tracking-[-0.02em]">Auto Fix</p>
        <div className="bg-white dark:bg-charcoal rounded-stadium p-8 shadow-card">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
