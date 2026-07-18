import { Outlet } from 'react-router-dom'
import FloatingNav from '../components/nav/FloatingNav'

const LINKS = [
  { to: '/customer/home', label: 'Home' },
  { to: '/customer/vehicles', label: 'Vehicles' },
  { to: '/customer/bookings', label: 'Bookings' },
  { to: '/customer/profile', label: 'Profile' },
]

export default function CustomerLayout() {
  return (
    <div className="bg-cream dark:bg-ink min-h-screen">
      <FloatingNav links={LINKS} />
      <main className="mx-auto w-[calc(100%-2rem)] max-w-5xl pb-16">
        <Outlet />
      </main>
    </div>
  )
}
