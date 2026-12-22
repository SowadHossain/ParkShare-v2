import { useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { API } from '../../../context/AuthContext.jsx'
import { errorText, hostShare, range, taka } from '../../../utils/format.js'
import Button from '../../../components/UI/Button.jsx'
import ConfirmDialog from '../../../components/UI/ConfirmDialog.jsx'
import { FormError } from '../../../components/UI/Field.jsx'

// Approve and decline for one pending request. `onDone` reloads whatever list or page it sits in.
export function RequestActions({ booking, onDone }) {
  const [busy, setBusy] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [problem, setProblem] = useState('')

  async function answer(action) {
    setBusy(true)
    setProblem('')
    try {
      await axios.post(`${API}/bookings/${booking.id}/${action}`)
      setConfirming(false)
      onDone()
    } catch (err) {
      setConfirming(false)
      setProblem(errorText(err, 'Couldn’t send your answer.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <FormError>{problem}</FormError>
      <div className="grid grid-cols-2 gap-3">
        <Button disabled={busy} onClick={() => answer('approve')}>{busy ? 'Sending…' : 'Approve'}</Button>
        <Button variant="secondary" disabled={busy} onClick={() => setConfirming(true)}>Decline</Button>
      </div>
      <ConfirmDialog open={confirming} onClose={() => setConfirming(false)} onConfirm={() => answer('reject')}
        title="Decline this request?" message={`${booking.driver_name} will be told and can look for another space.`}
        confirmLabel="Decline request" danger busy={busy} />
    </>
  )
}

export default function RequestCard({ booking, onDone }) {
  return (
    <div className="p-4 bg-white border border-ink rounded-panel">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <div className="min-w-0">
          <Link to={`/host/bookings/${booking.id}`} className="font-semibold underline underline-offset-4 break-words">{booking.driver_name}</Link>
          <div className="mt-1 text-sm text-muted break-words">{booking.spot_title}</div>
        </div>
        <div className="text-sm">You’d earn <span className="font-mono font-bold">{taka(hostShare(booking.total_price))}</span></div>
      </div>
      <div className="mt-2 mb-4 font-mono text-sm">{range(booking.start_time, booking.end_time)}</div>
      <RequestActions booking={booking} onDone={onDone} />
    </div>
  )
}
