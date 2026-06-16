import { useState } from 'react'
import { Paperclip, CornerDownRight, Clock } from 'lucide-react'
import toast from 'react-hot-toast'
import { useWorkLogMutations } from '../../hooks/api'
import { apiError, tokenStore } from '../../lib/api'
import { Avatar } from '../ui/Misc'
import Button from '../ui/Button'
import Card from '../ui/Card'
import { fmtRelative, fmtDateTime } from '../../lib/format'

/** A single work log with its conversation thread and a reply box. */
export default function WorkLogCard({ log }) {
  const { reply } = useWorkLogMutations()
  const [message, setMessage] = useState('')
  const [showReply, setShowReply] = useState(false)
  const replies = log.replies || []

  async function onReply(e) {
    e.preventDefault()
    if (!message.trim()) return
    try {
      await reply.mutateAsync({ logId: log.id, message })
      setMessage('')
      setShowReply(false)
      toast.success('Reply posted')
    } catch (err) {
      toast.error(apiError(err, 'Could not post reply'))
    }
  }

  // Attachment download must carry the bearer token, so open via fetch-blob.
  const downloadAttachment = async () => {
    try {
      const res = await fetch(log.attachment_url, {
        headers: { Authorization: `Bearer ${tokenStore.get()}` },
      })
      if (!res.ok) throw new Error()
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = log.attachment_name || 'attachment'
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      toast.error('Could not download attachment')
    }
  }

  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <Avatar name={log.user?.name} size={36} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">{log.user?.name}</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500 dark:bg-slate-700 dark:text-slate-300">
              <Clock size={12} /> {log.hours_worked}h
            </span>
            <span className="text-xs text-slate-400" title={fmtDateTime(log.logged_at)}>{fmtRelative(log.logged_at)}</span>
          </div>
          <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300">{log.description}</p>

          {log.attachment_url && (
            <button
              onClick={downloadAttachment}
              className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              <Paperclip size={14} /> {log.attachment_name}
            </button>
          )}

          {/* Conversation thread */}
          {replies.length > 0 && (
            <div className="mt-3 space-y-2 border-l-2 border-slate-100 pl-3 dark:border-slate-700">
              {replies.map((r) => (
                <div key={r.id} className="flex items-start gap-2">
                  <Avatar name={r.user?.name} size={24} />
                  <div>
                    <p className="text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">{r.user?.name}</span>{' '}
                      <span className="text-slate-400">{fmtRelative(r.created_at)}</span>
                    </p>
                    <p className="whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300">{r.message}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {showReply ? (
            <form onSubmit={onReply} className="mt-3 flex gap-2">
              <input
                autoFocus
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write a reply…"
                className="flex-1 rounded-lg border-0 px-3 py-1.5 text-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:ring-slate-600"
              />
              <Button type="submit" size="sm" loading={reply.isPending}>Send</Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setShowReply(false)}>Cancel</Button>
            </form>
          ) : (
            <button
              onClick={() => setShowReply(true)}
              className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400"
            >
              <CornerDownRight size={14} /> Reply
            </button>
          )}
        </div>
      </div>
    </Card>
  )
}
