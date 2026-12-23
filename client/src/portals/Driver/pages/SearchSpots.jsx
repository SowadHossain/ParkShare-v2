import { useState, useEffect, useCallback, useRef } from 'react'
import axios from 'axios'
import { useJsApiLoader, Autocomplete } from '@react-google-maps/api'
import { API } from '../../../context/AuthContext.jsx'
import SpotCard from '../components/SpotCard.jsx'
import FilterPanel from '../components/FilterPanel.jsx'
import MapView from '../components/MapView.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import EmptyState from '../../../components/UI/EmptyState.jsx'

const DEFAULT_CENTER  = { lat: 23.7937, lng: 90.4066 }
const DEFAULT_FILTERS = { maxPrice: 1000, vehicleSize: '', minRating: 0 }
const LIBRARIES       = ['places']

function LocationInput({ isLoaded, loadError, onPlace, className = '' }) {
  const acRef = useRef(null)
  const box = `w-full h-12 px-4 rounded-control bg-white border border-ink/50 text-base ${className}`

  if (!isLoaded) {
    return (
      <div className={`${box} flex items-center text-muted`}>
        {loadError ? 'Location search unavailable' : 'Loading…'}
      </div>
    )
  }
  function handlePlace() {
    const loc = acRef.current?.getPlace()?.geometry?.location
    if (loc) onPlace({ lat: loc.lat(), lng: loc.lng() })
  }
  return (
    <Autocomplete onLoad={a => (acRef.current = a)} onPlaceChanged={handlePlace} className="flex-1 min-w-0">
      <input type="text" aria-label="Search by area or landmark" placeholder="Area or landmark" className={box} />
    </Autocomplete>
  )
}

export default function SearchSpots() {
  const [spots, setSpots]         = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(false)
  const [filters, setFilters]     = useState(DEFAULT_FILTERS)
  const [center, setCenter]       = useState(DEFAULT_CENTER)
  const [selectedId, setSelectedId] = useState(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [geoBlocked, setGeoBlocked] = useState(false)

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
    libraries: LIBRARIES,
  })

  const fetchSpots = useCallback(async () => {
    setLoading(true)
    setError(false)
    try {
      const params = {
        lat: center.lat, lng: center.lng,
        ...(filters.maxPrice < 1000 && { maxPrice: filters.maxPrice }),
        ...(filters.vehicleSize    && { vehicleSize: filters.vehicleSize }),
        ...(filters.minRating > 0  && { minRating: filters.minRating }),
      }
      const res = await axios.get(`${API}/spots`, { params })
      setSpots(res.data)
    } catch {
      setSpots([])
      setError(true)
    }
    setLoading(false)
  }, [center.lat, center.lng, filters.maxPrice, filters.vehicleSize, filters.minRating])

  useEffect(() => { fetchSpots() }, [fetchSpots])

  useEffect(() => {
    if (!navigator.geolocation) { setGeoBlocked(true); return }
    navigator.geolocation.getCurrentPosition(
      pos => setCenter({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setGeoBlocked(true)
    )
  }, [])

  // Choosing a marker brings its card into view in whichever list is showing.
  function selectFromMap(id) {
    setSelectedId(id)
    document.querySelectorAll(`[data-spot="${id}"]`).forEach(el =>
      el.scrollIntoView({ block: 'nearest', inline: 'center' })
    )
  }

  const summary = loading ? 'Searching…'
    : error ? 'Couldn’t load spaces'
    : `${spots.length} ${spots.length === 1 ? 'space' : 'spaces'} nearby`

  const map = (
    <MapView spots={spots} center={center} onCenterChange={setCenter} isLoaded={isLoaded} loadError={loadError}
      selectedId={selectedId} onSelect={selectFromMap} />
  )
  const list = loading ? <Loader size="sm" />
    : error ? <EmptyState icon="!" title="Couldn’t load spaces" message="Check your connection and try again." action="Try again" onAction={fetchSpots} />
    : spots.length === 0 ? <EmptyState icon="◻" title="No spaces available" message="Try another area or change your filters." />
    : (
      <div className="flex flex-col gap-2">
        {spots.map(s => (
          <SpotCard key={s.id} spot={s} highlighted={s.id === selectedId} onHighlight={() => setSelectedId(s.id)} />
        ))}
      </div>
    )

  return (
    // The negative margin cancels the layout's bottom-nav padding: the sheet reserves that space itself.
    <div className="flex flex-col h-[calc(100dvh-68px)] -mb-28 md:mb-0">
      <h1 className="sr-only">Find parking</h1>

      {/* ── DESKTOP layout ── */}
      <div className="hidden md:flex flex-1 overflow-hidden min-h-0">
        <div className="w-56 flex-shrink-0 border-r border-black/10 overflow-y-auto p-5">
          <h2 className="text-xl font-bold mb-5">Filters</h2>
          <FilterPanel filters={filters} onChange={setFilters} />
        </div>

        <div className="w-72 lg:w-[360px] flex-shrink-0 border-r border-black/10 overflow-y-auto">
          <div className="p-4 border-b border-black/10 sticky top-0 bg-paper z-10">
            <LocationInput isLoaded={isLoaded} loadError={loadError} onPlace={setCenter} />
            <div aria-live="polite" className="mt-3 text-sm font-semibold">{summary}</div>
            {geoBlocked && <div className="mt-1 text-sm text-warning">Your location is off. Showing Dhaka.</div>}
          </div>
          <div className="p-4">{list}</div>
        </div>

        <div className="flex-1 relative">{map}</div>
      </div>

      {/* ── MOBILE layout: full-screen map + floating elements ── */}
      <div className="md:hidden flex-1 relative overflow-hidden">
        <div className="absolute inset-0">{map}</div>

        <div className="absolute top-4 left-4 right-4 z-20 flex gap-2">
          <LocationInput isLoaded={isLoaded} loadError={loadError} onPlace={setCenter} className="shadow-md" />
          <button type="button" onClick={() => setShowFilters(s => !s)}
            aria-expanded={showFilters}
            className={`h-12 px-4 rounded-control border border-ink/50 text-sm font-semibold shadow-md flex-shrink-0 ${showFilters ? 'bg-ink text-paper' : 'bg-white text-ink'}`}>
            Filters
          </button>
        </div>

        {showFilters && (
          <div className="absolute top-[72px] left-4 right-4 z-20 bg-white rounded-panel shadow-xl p-4 max-h-[calc(100%-180px)] overflow-y-auto">
            <FilterPanel filters={filters} onChange={setFilters} />
          </div>
        )}

        {/* Bottom sheet — sits above the floating nav */}
        <div
          className="absolute inset-x-0 bottom-0 z-10 flex flex-col bg-paper rounded-t-3xl shadow-[0_-12px_40px_rgba(0,0,0,0.14)] transition-[height] duration-150"
          style={{ height: sheetOpen ? '75%' : 'calc(264px + env(safe-area-inset-bottom, 0px))' }}
        >
          <div className="px-4 pt-3 pb-2 flex items-center justify-between gap-3">
            <div>
              <div className="text-lg font-bold leading-tight">{summary}</div>
              <div className="text-sm text-muted">
                {geoBlocked ? 'Your location is off. Showing Dhaka.' : 'Sorted by distance'}
              </div>
            </div>
            <button type="button" onClick={() => setSheetOpen(s => !s)} aria-expanded={sheetOpen}
              className="min-h-[44px] px-3 text-sm font-semibold underline underline-offset-4 whitespace-nowrap">
              {sheetOpen ? 'Show map' : 'Show list'}
            </button>
          </div>

          {sheetOpen ? (
            <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-1 pb-28">{list}</div>
          ) : (
            <div className="flex gap-3 px-4 py-1 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
              {loading && <div className="w-72 h-[90px] bg-paper2 rounded-panel animate-pulse" />}
              {error && <button type="button" onClick={fetchSpots} className="min-h-[44px] text-sm font-semibold underline underline-offset-4">Try again</button>}
              {!loading && !error && spots.length === 0 && <p className="text-sm text-muted">Try another area or change your filters.</p>}
              {!loading && spots.map(s => (
                <div key={s.id} className="flex-shrink-0 w-72">
                  <SpotCard spot={s} compact highlighted={s.id === selectedId} onHighlight={() => setSelectedId(s.id)} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
