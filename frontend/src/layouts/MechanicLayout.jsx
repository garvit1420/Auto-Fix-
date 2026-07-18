import { Outlet } from 'react-router-dom'
import FloatingNav from '../components/nav/FloatingNav'

const LINKS = [
  { to: '/mechanic/dashboard', label: 'Dashboard' },
  { to: '/mechanic/history', label: 'History' },
  { to: '/mechanic/earnings', label: 'Earnings' },
  { to: '/mechanic/profile', label: 'Profile' },
]

export default function MechanicLayout() {
  return (
    <div className="bg-cream dark:bg-ink min-h-screen">
      <FloatingNav links={LINKS} />
      <main className="mx-auto w-[calc(100%-2rem)] max-w-5xl pb-16">
        <Outlet />
      </main>
    </div>
  )
}
