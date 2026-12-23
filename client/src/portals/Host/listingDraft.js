import { useState } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'

const EMPTY = {
  lat: null, lng: null, address: '',
  title: '', description: '', rules: '', vehicleSize: 'sedan', availableFrom: '09:00', availableTo: '17:00',
  hourlyPrice: 100,
}

// Kept per account, so one host never sees another's draft on a shared computer.
const draftKey = userId => `listing-draft-${userId}`

export const hasDraft = userId => localStorage.getItem(draftKey(userId)) !== null

// Files can't be stored with the draft. They last until the tab is reloaded.
export const draftPhotos = { files: [] }

// Every change is saved straight away, so leaving halfway or going back a step loses nothing.
export function useDraft() {
  const { user } = useAuth()
  const key = draftKey(user.id)
  const saved = () => ({ ...EMPTY, ...JSON.parse(localStorage.getItem(key)) })
  const [draft, setDraft] = useState(saved)

  function update(patch) {
    const next = { ...saved(), ...patch } // not `draft`: the location callback can arrive after other edits
    localStorage.setItem(key, JSON.stringify(next))
    setDraft(next)
  }
  function clear() {
    localStorage.removeItem(key)
    draftPhotos.files = []
  }
  return { draft, update, clear }
}

// The first step that still needs an answer, or null when the listing is ready.
export function unfinishedStep(draft) {
  if (!draft.lat || !draft.lng || !draft.address.trim()) return 'location'
  if (!draft.title.trim()) return 'details'
  if (!(draft.hourlyPrice >= MIN_PRICE)) return 'pricing'
  return null
}

// A one-hour booking has to clear the smallest amount a card can be charged (about US$0.50).
export const MIN_PRICE = 70
