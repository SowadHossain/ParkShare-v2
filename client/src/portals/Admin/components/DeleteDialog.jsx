import { useState } from 'react'
import axios from 'axios'
import { API } from '../../../context/AuthContext.jsx'
import { errorText } from '../../../utils/format.js'
import ConfirmDialog from '../../../components/UI/ConfirmDialog.jsx'

// Confirms, deletes `path`, then calls onDeleted. Stays open with the reason if the server refuses.
export default function DeleteDialog({ path, title, message, onClose, onDeleted }) {
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

  async function handleDelete() {
    setBusy(true)
    setProblem('')
    try {
      await axios.delete(`${API}${path}`)
      onDeleted()
    } catch (err) {
      setProblem(errorText(err, 'Couldn’t delete this.'))
      setBusy(false)
    }
  }

  return (
    <ConfirmDialog open onClose={onClose} onConfirm={handleDelete} title={title} message={`${message} You can’t undo this.`}
      confirmLabel={busy ? 'Deleting…' : 'Delete'} danger busy={busy} error={problem} />
  )
}

export const DELETE_USER = 'Removes their profile, spaces, bookings, reviews and payment records. Open bookings are cancelled and refunded first.'
export const DELETE_SPACE = 'Removes its bookings, reviews and payment records. Open bookings are cancelled and refunded first. To only hide it, pause it instead.'
