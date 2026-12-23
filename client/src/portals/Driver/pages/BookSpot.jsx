import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { useAuth, API } from '../../../context/AuthContext.jsx'
import useApi from '../../../utils/useApi.js'
import { date as showDate, dayKey, errorText, openHours, rate, taka, time, tooLarge } from '../../../utils/format.js'
import Page, { Details, Panel } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'
import Field, { FormError, Select } from '../../../components/UI/Field.jsx'

const STEP = 15 * 60000
const HOUR = 60 * 60000
const DAY = 24 * HOUR

// When the space opens on a date, and for how long. Hours can run past midnight; no hours means always open.
function opening(spot, day) {
  if (!spot.available_from || !spot.available_to) return { from: Date.parse(`${day}T00:00:00+06:00`), length: DAY }
  const from = Date.parse(`${day}T${spot.available_from.slice(0, 5)}:00+06:00`)
  const to = Date.parse(`${day}T${spot.available_to.slice(0, 5)}:00+06:00`)
  return { from, length: to > from ? to - from : to - from + DAY }
}

// Start times with at least an hour free, and the latest end for each. All values are timestamps.
function freeStarts(spot, day, booked) {
  const { from, length } = opening(spot, day)
  const busy = booked.map(b => [Date.parse(b.start), Date.parse(b.end)])
  const starts = []
  for (let start = Math.ceil(from / STEP) * STEP; start < from + length; start += STEP) {
    if (start <= Date.now() || busy.some(([s, e]) => start >= s && start < e)) continue
    const closes = length === DAY ? start + DAY : from + length
    const latest = Math.min(closes, ...busy.filter(([s]) => s > start).map(([s]) => s))
    if (latest - start >= HOUR) starts.push({ start, latest })
  }
  return starts
}

function endTimes({ start, latest }) {
  const ends = []
  for (let end = start + HOUR; end <= latest; end += STEP) ends.push(end)
  return ends
}

function hoursLabel(ms) {
  const h = ms / HOUR
  return `${Number(h.toFixed(2))} ${h === 1 ? 'hour' : 'hours'}`
}

export default function BookSpot() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const today = dayKey(Date.now())
  const [day, setDay] = useState(today)
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState('')
  const { data: spot, loading, error, reload } = useApi(`/spots/${id}`)
  const slots = useApi(day ? `/spots/${id}/booked-slots?date=${day}` : null)

  if (loading) return <Loader />
  if (error) return <LoadError status={error} what="this space" onRetry={reload} />
  if (!spot.is_active || tooLarge(user, spot)) return <Navigate to={`/driver/spots/${id}`} replace />

  const starts = slots.data ? freeStarts(spot, day, slots.data) : []
  const chosen = starts.find(s => String(s.start) === start)
  const ends = chosen ? endTimes(chosen) : []
  const endAt = ends.find(e => String(e) === end)
  const total = endAt ? ((endAt - chosen.start) / HOUR) * parseFloat(spot.hourly_price) : 0
  // Names the day only when the time falls after midnight.
  const label = t => (dayKey(t) === day ? time(t) : `${time(t)}, ${showDate(t)}`)

  function changeDay(value) { setDay(value); setStart(''); setEnd(''); setProblem('') }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!endAt) return
    setSending(true)
    setProblem('')
    try {
      const { data } = await axios.post(`${API}/bookings`, {
        spotId: spot.id,
        startTime: new Date(chosen.start).toISOString(),
        endTime: new Date(endAt).toISOString(),
      })
      navigate(`/driver/bookings/${data.id}`, { replace: true })
    } catch (err) {
      setProblem(errorText(err, 'Couldn’t send your request.'))
      setSending(false)
      if (err.response?.status === 409) { setStart(''); setEnd(''); slots.reload() }
    }
  }

  return (
    <Page title="Choose a time" intro={spot.title} back={[`/driver/spots/${id}`, 'Space']} width="narrow">
      <Panel>
        <Details rows={[
          ['Address', spot.address],
          ['Price', rate(spot.hourly_price), true],
          ['Open', openHours(spot), true],
          ['Shortest stay', '1 hour'],
        ]} />
      </Panel>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Field label="Date" type="date" required min={today} value={day} onChange={e => changeDay(e.target.value)} />

        {!day ? null
          : slots.error ? (
            <p role="alert" className="text-sm text-danger">
              Couldn’t check free times.{' '}
              <button type="button" onClick={slots.reload} className="min-h-[44px] font-semibold underline underline-offset-4">Try again</button>
            </p>
          )
          : slots.loading ? <Loader size="sm" />
          : starts.length === 0 ? <p role="status" className="p-4 bg-paper2 rounded-panel text-sm">No free times on this date. Try another day.</p>
          : (
            <div className="grid grid-cols-2 gap-3">
              <Select label="Arrive" required value={chosen ? start : ''} onChange={e => { setStart(e.target.value); setEnd('') }}
                options={[['', 'Choose'], ...starts.map(s => [s.start, label(s.start)])]} />
              <Select label="Leave" required disabled={!chosen} value={endAt ? end : ''} onChange={e => setEnd(e.target.value)}
                options={[['', 'Choose'], ...ends.map(t => [t, label(t)])]} />
            </div>
          )}

        {endAt && (
          <div aria-live="polite">
            <Details rows={[['Duration', hoursLabel(endAt - chosen.start)]]} total={['Total', taka(total)]} />
          </div>
        )}
        <div>
          <FormError>{problem}</FormError>
          <Button type="submit" fullWidth disabled={sending || !endAt}>{sending ? 'Sending…' : 'Request to book'}</Button>
          <p className="mt-3 text-sm text-muted">The host approves first. You aren’t charged now.</p>
        </div>
      </form>
    </Page>
  )
}
