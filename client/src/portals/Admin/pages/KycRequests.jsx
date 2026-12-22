import { useState } from 'react'
import axios from 'axios'
import { API } from '../../../context/AuthContext.jsx'
import useApi from '../../../utils/useApi.js'
import { date, errorText } from '../../../utils/format.js'
import Page, { Details } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'
import ConfirmDialog from '../../../components/UI/ConfirmDialog.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'
import EmptyState from '../../../components/UI/EmptyState.jsx'
import { FormError, TextArea } from '../../../components/UI/Field.jsx'

const ANSWERS = {
  'request-resubmit': { title: 'Ask for changes?', label: 'Ask for changes', hint: 'Say what to correct. They get this as a notification.' },
  reject: { title: 'Reject this ID?', label: 'Reject', danger: true, hint: 'They get this as a notification and can send new details.' },
}

// The number, then what we know about it: used by another account, on the verified list, or neither.
function IdValue({ value, conflict, listed }) {
  return (
    <>
      <span className="font-mono">{value || 'Not provided'}</span>
      {conflict ? <span className="block text-sm font-semibold text-danger">! Already used by {conflict}</span>
        : listed ? <span className="block text-sm font-semibold text-success">✓ On the verified list</span>
        : <span className="block text-sm text-muted">Not on the verified list</span>}
    </>
  )
}

export default function KycRequests() {
  const { data: requests, setData, loading, error, reload } = useApi('/admin/kyc-requests')
  const [asking, setAsking] = useState(null) // { user, action } while the reason dialog is open
  const [reason, setReason] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [problem, setProblem] = useState('')

  async function answer(user, action) {
    setBusyId(user.id)
    setProblem('')
    try {
      await axios.post(`${API}/admin/kyc-requests/${user.id}/${action}`, { reason: reason.trim() })
      setData(list => list.filter(u => u.id !== user.id))
      setAsking(null)
    } catch (err) {
      setProblem(errorText(err, 'Couldn’t save your answer.'))
    } finally {
      setBusyId(null)
    }
  }

  function ask(user, action) { setProblem(''); setReason(''); setAsking({ user, action }) }
  const dialog = asking && ANSWERS[asking.action]

  return (
    <Page title="ID requests" intro="People can’t book or host until their ID is approved. Oldest first.">
      {!asking && <FormError>{problem}</FormError>}
      {loading ? <Loader />
        : error ? <LoadError status={error} what="ID requests" onRetry={reload} />
        : requests.length === 0 ? <EmptyState icon="✓" title="No IDs to check" message="New sign-ups appear here once they send their details." />
        : (
          <ul className="flex flex-col gap-4">
            {requests.map(u => (
              <li key={u.id} className="p-5 bg-white border border-ink/20 rounded-panel">
                <h2 className="text-xl font-bold break-words">{u.name}</h2>
                <div className="mb-2 text-sm text-muted break-words">{u.email}</div>
                <Details rows={[
                  ['Account', <span className="capitalize">{u.role}</span>],
                  ['National ID', <IdValue value={u.nid} conflict={u.nid_conflict} listed={u.nid_listed} />],
                  u.license_plate && ['Licence plate', <IdValue value={u.license_plate} conflict={u.plate_conflict} listed={u.plate_listed} />],
                  ['Joined', date(u.created_at)],
                ]} />
                <div className="mt-4 flex flex-wrap gap-3">
                  <Button disabled={busyId === u.id || !!u.nid_conflict || !!u.plate_conflict} onClick={() => answer(u, 'approve')}>Approve</Button>
                  <Button variant="secondary" disabled={busyId === u.id} onClick={() => ask(u, 'request-resubmit')}>Ask for changes</Button>
                  <Button variant="ghost" className="!text-danger sm:ml-auto" disabled={busyId === u.id} onClick={() => ask(u, 'reject')}>Reject</Button>
                </div>
              </li>
            ))}
          </ul>
        )}

      {dialog && (
        <ConfirmDialog open onClose={() => setAsking(null)} onConfirm={() => answer(asking.user, asking.action)}
          title={dialog.title} message={`${asking.user.name}, ${asking.user.email}`} confirmLabel={dialog.label} danger={dialog.danger}
          busy={busyId !== null || !reason.trim()} error={problem}>
          <div className="mb-5"><TextArea label="Reason" rows={3} maxLength={300} hint={dialog.hint} value={reason} onChange={e => setReason(e.target.value)} /></div>
        </ConfirmDialog>
      )}
    </Page>
  )
}
