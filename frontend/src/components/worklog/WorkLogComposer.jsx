import { useState } from 'react'
import { Paperclip, Send } from 'lucide-react'
import toast from 'react-hot-toast'
import { useWorkLogMutations } from '../../hooks/api'
import { apiError } from '../../lib/api'
import { Textarea, Input } from '../ui/Field'
import Button from '../ui/Button'
import Card from '../ui/Card'

/** Form for an employee to submit a work log against a task. */
export default function WorkLogComposer({ taskId }) {
  const { submit } = useWorkLogMutations()
  const [description, setDescription] = useState('')
  const [hours, setHours] = useState('')
  const [file, setFile] = useState(null)
  const [errors, setErrors] = useState({})

  async function onSubmit(e) {
    e.preventDefault()
    setErrors({})
    const fd = new FormData()
    fd.append('description', description)
    fd.append('hours_worked', hours)
    if (file) fd.append('attachment', file)

    try {
      await submit.mutateAsync({ taskId, formData: fd })
      toast.success('Work log submitted')
      setDescription('')
      setHours('')
      setFile(null)
    } catch (err) {
      setErrors(err?.response?.data?.errors || {})
      toast.error(apiError(err, 'Could not submit log'))
    }
  }

  return (
    <Card className="p-4">
      <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">Log your work</h3>
      <form onSubmit={onSubmit} className="space-y-3">
        <Textarea
          placeholder="What did you work on?"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          error={errors.description?.[0]}
          required
        />
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-32">
            <Input
              label="Hours"
              type="number"
              step="0.25"
              min="0"
              max="24"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              error={errors.hours_worked?.[0]}
              required
            />
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800">
            <Paperclip size={16} />
            <span className="max-w-32 truncate">{file ? file.name : 'Attach file'}</span>
            <input type="file" className="hidden" onChange={(e) => setFile(e.target.files[0] || null)} />
          </label>
          <Button type="submit" icon={Send} loading={submit.isPending} className="ml-auto">
            Submit
          </Button>
        </div>
        {errors.attachment && <p className="text-xs text-rose-500">{errors.attachment[0]}</p>}
      </form>
    </Card>
  )
}
