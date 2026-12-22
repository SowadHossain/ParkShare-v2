import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { API } from '../../context/AuthContext.jsx'
import useApi from '../../utils/useApi.js'
import { dateTime } from '../../utils/format.js'
import Page from '../../components/UI/Page.jsx'
import Button from '../../components/UI/Button.jsx'
import Loader from '../../components/UI/Loader.jsx'
import LoadError from '../../components/UI/LoadError.jsx'
import EmptyState from '../../components/UI/EmptyState.jsx'
import { FormError } from '../../components/UI/Field.jsx'

export default function Notifications() {
  const navigate = useNavigate()
  const { data: items, setData, loading, error, reload } = useApi('/notifications')
  const [failed, setFailed] = useState(false)

  // Updates the list first, then puts the server's version back if saving fails.
  function change(request, next) {
    setFailed(false)
    setData(next)
    return request.catch(() => { setFailed(true); reload() })
  }
  const markRead = id => change(axios.patch(`${API}/notifications/${id}/read`), ns => ns.map(n => (n.id === id ? { ...n, is_read: true } : n)))
  const markAll = () => change(axios.patch(`${API}/notifications/read-all`), ns => ns.map(n => ({ ...n, is_read: true })))
  const remove = id => change(axios.delete(`${API}/notifications/${id}`), ns => ns.filter(n => n.id !== id))

  function open(n) {
    if (!n.is_read) markRead(n.id)
    if (n.link) navigate(n.link)
  }

  return (
    <Page title="Notifications"
      action={items?.some(n => !n.is_read) && <Button variant="secondary" onClick={markAll}>Mark all read</Button>}>
      {failed && <FormError>That change wasn’t saved. Try again.</FormError>}
      {loading ? <Loader />
        : error ? <LoadError status={error} what="notifications" onRetry={reload} />
        : items.length === 0 ? <EmptyState icon="✓" title="You’re all caught up" message="Booking and payment updates will appear here." />
        : (
          <ul className="flex flex-col gap-2">
            {items.map(n => (
              <li key={n.id} className={`flex items-stretch bg-white border rounded-panel overflow-hidden ${n.is_read ? 'border-ink/20' : 'border-ink'}`}>
                <button type="button" onClick={() => open(n)} className="flex-1 min-w-0 p-4 text-left hover:bg-paper2/50">
                  <span className={`block leading-relaxed ${n.is_read ? '' : 'font-semibold'}`}>{n.message}</span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-muted">
                    {dateTime(n.created_at)}
                    {!n.is_read && <span className="px-2 rounded-full bg-lime text-ink text-xs font-semibold leading-5">New</span>}
                  </span>
                </button>
                <button type="button" onClick={() => remove(n.id)} aria-label={`Delete notification: ${n.message}`}
                  className="px-4 min-w-[44px] text-sm font-medium text-muted hover:text-danger border-l border-ink/10">
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
    </Page>
  )
}
