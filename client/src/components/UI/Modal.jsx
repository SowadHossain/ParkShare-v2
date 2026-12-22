import { useId, useLayoutEffect, useRef } from 'react'

// Native <dialog>: the browser traps focus, handles Escape and returns focus on close.
export function Dialog({ onClose, className = '', children, ...props }) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = ''
    }
  }, [])

  return (
    <dialog
      ref={ref}
      onCancel={e => { e.preventDefault(); onClose() }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      className={`p-0 bg-paper text-ink ${className}`}
      {...props}
    >
      {children}
    </dialog>
  )
}

export default function Modal({ open, onClose, title, children }) {
  const titleId = useId()
  if (!open) return null
  return (
    <Dialog onClose={onClose} aria-labelledby={title ? titleId : undefined}
      className="rounded-panel w-[calc(100%-32px)] max-w-md shadow-2xl">
      <div className="p-6">
        {title && <h2 id={titleId} className="text-xl font-bold mb-4">{title}</h2>}
        {children}
      </div>
    </Dialog>
  )
}
