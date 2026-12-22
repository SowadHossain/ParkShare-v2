import { useEffect, useState } from 'react'
import { time } from '../../../utils/format.js'

const pad = n => String(n).padStart(2, '0')

export default function CountdownTimer({ endTime, onEnd }) {
  const [left, setLeft] = useState(() => new Date(endTime) - Date.now())
  const ended = left <= 0

  useEffect(() => {
    if (ended) { onEnd?.(); return }
    const tick = setInterval(() => setLeft(new Date(endTime) - Date.now()), 1000)
    return () => clearInterval(tick)
  }, [endTime, ended])

  const seconds = Math.max(0, Math.floor(left / 1000))
  return (
    <div role="timer" className="p-5 mb-5 bg-ink text-paper rounded-panel">
      <div className="text-sm font-semibold">{ended ? 'Your time is up' : 'Time left'}</div>
      <div className="mt-1 font-mono text-4xl font-bold">
        {pad(Math.floor(seconds / 3600))}:{pad(Math.floor(seconds / 60) % 60)}:{pad(seconds % 60)}
      </div>
      <div className="mt-1 text-sm text-paper/70">Leave by {time(endTime)}</div>
    </div>
  )
}
