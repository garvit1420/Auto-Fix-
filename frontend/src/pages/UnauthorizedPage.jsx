import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-center">
      <h1>Access denied</h1>
      <p className="text-slate">Your account doesn't have permission to view this page.</p>
      <Link to="/">
        <Button>Go home</Button>
      </Link>
    </div>
  )
}
