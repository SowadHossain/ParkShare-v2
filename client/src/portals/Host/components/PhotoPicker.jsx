import { useEffect, useMemo, useRef, useState } from 'react'
import Button from '../../../components/UI/Button.jsx'

const MAX = 5
const MAX_BYTES = 5 * 1024 * 1024
const TYPES = ['image/jpeg', 'image/png', 'image/webp']

// `urls` are photos already on the listing; `files` are waiting to be uploaded.
export default function PhotoPicker({ urls = [], onUrls, files, onFiles }) {
  const input = useRef(null)
  const [problem, setProblem] = useState('')
  const previews = useMemo(() => files.map(f => URL.createObjectURL(f)), [files])
  useEffect(() => () => previews.forEach(src => URL.revokeObjectURL(src)), [previews])

  const room = MAX - urls.length - files.length

  function add(e) {
    const picked = Array.from(e.target.files)
    e.target.value = '' // lets the same photo be chosen again after removing it
    const good = picked.filter(f => TYPES.includes(f.type) && f.size <= MAX_BYTES)
    setProblem(
      good.length < picked.length ? 'Some photos were skipped. Use JPG, PNG or WebP under 5 MB.'
        : good.length > room ? `Only the first ${room} were added. The limit is ${MAX}.` : ''
    )
    onFiles([...files, ...good.slice(0, room)])
  }

  const photos = [
    ...urls.map(src => ({ src, remove: () => onUrls(urls.filter(u => u !== src)) })),
    ...previews.map((src, i) => ({ src, remove: () => onFiles(files.filter((_, n) => n !== i)) })),
  ]

  return (
    <div>
      <div className="mb-1.5 text-sm font-semibold">Photos (optional)</div>
      {photos.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 mb-3">
          {photos.map(({ src, remove }, i) => (
            <li key={src} className="bg-white border border-ink/20 rounded-control overflow-hidden">
              <img src={src} alt={`Photo ${i + 1}`} className="w-full h-28 object-cover bg-paper2" />
              <button type="button" onClick={remove} aria-label={`Remove photo ${i + 1}`}
                className="w-full min-h-[44px] text-sm font-semibold text-danger hover:bg-danger/10">Remove</button>
            </li>
          ))}
        </ul>
      )}
      {room > 0 && <Button variant="secondary" onClick={() => input.current.click()}>Add photos</Button>}
      <input ref={input} type="file" multiple accept={TYPES.join(',')} onChange={add} className="hidden" />
      <p role="status" className={`mt-1.5 text-sm ${problem ? 'text-danger font-medium' : 'text-muted'}`}>
        {problem || `Up to ${MAX}. Show the entrance and where to park.`}
      </p>
    </div>
  )
}
