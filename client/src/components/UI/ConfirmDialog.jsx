import Modal from './Modal.jsx'
import Button from './Button.jsx'
import { FormError } from './Field.jsx'

export default function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirm', danger = false, busy = false, error, children }) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      {message && <p className="text-muted text-sm mb-6 leading-relaxed">{message}</p>}
      {children}
      <FormError>{error}</FormError>
      <div className="flex gap-3 justify-end">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant={danger ? 'danger' : 'primary'} disabled={busy} onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </Modal>
  )
}
