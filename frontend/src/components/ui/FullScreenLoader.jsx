import Spinner from './Spinner'

export default function FullScreenLoader() {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-slate-100 dark:bg-slate-950">
      <Spinner size={32} className="text-indigo-600 dark:text-indigo-400" />
    </div>
  )
}
