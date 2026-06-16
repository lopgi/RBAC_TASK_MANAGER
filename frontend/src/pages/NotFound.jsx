import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <p className="text-6xl font-black text-indigo-600 dark:text-indigo-400">404</p>
      <p className="mt-2 text-lg font-medium text-slate-700 dark:text-slate-200">Page not found</p>
      <Link to="/" className="mt-4">
        <Button>Back to dashboard</Button>
      </Link>
    </div>
  )
}
