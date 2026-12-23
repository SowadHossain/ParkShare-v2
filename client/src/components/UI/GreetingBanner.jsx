import { useState, useEffect, useCallback } from 'react'

// Shown once per sign-in. Tapping anywhere skips it.
export default function GreetingBanner({ user }) {
  const key = `greeted_${user.id}`
  const [open, setOpen] = useState(() => !sessionStorage.getItem(key))
  const onDone = useCallback(() => {
    sessionStorage.setItem(key, '1')
    setOpen(false)
  }, [key])

  return open ? <Greeting name={user.name?.split(' ')[0]} onDone={onDone} /> : null
}

function Greeting({ name, onDone }) {
  const full = `Salam, ${name}.`
  const [displayed, setDisplayed] = useState('')
  const [fadingOut, setFadingOut] = useState(false)

  const finish = useCallback(() => {
    setFadingOut(true)
    setTimeout(onDone, 480)
  }, [onDone])

  useEffect(() => {
    // Reduced motion: show the whole line at once
    let i = matchMedia('(prefers-reduced-motion: reduce)').matches ? full.length - 1 : 0
    const tick = setInterval(() => {
      i++
      setDisplayed(full.slice(0, i))
      if (i >= full.length) {
        clearInterval(tick)
        setTimeout(finish, 1200)
      }
    }, 55)
    return () => clearInterval(tick)
  }, [full, finish])

  return (
    <div onClick={onDone}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-ink transition-opacity duration-500 ${fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
    >
      <div className="text-paper text-4xl md:text-6xl font-bold tracking-tight px-6 text-center">
        {displayed}
        <span className={`typewriter-cursor ml-0.5 ${displayed.length >= full.length ? 'opacity-0' : ''}`}>|</span>
      </div>
    </div>
  )
}
