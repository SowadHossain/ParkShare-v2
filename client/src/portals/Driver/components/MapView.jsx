import { GoogleMap, MarkerF, InfoWindowF } from '@react-google-maps/api'
import { useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

const MAP_STYLE = [
  { featureType: 'all', stylers: [{ saturation: -20 }] },
  { featureType: 'road', stylers: [{ lightness: 20 }] },
]

export default function MapView({ spots = [], center, onCenterChange, isLoaded, loadError, selectedId, onSelect }) {
  const navigate = useNavigate()
  // Hovering a card highlights its marker without opening the popup, which would pan the map.
  const [openId, setOpenId] = useState(null)
  const openSpot = openId === selectedId ? spots.find(s => s.id === openId) : null
  const mapRef = useRef(null)

  const onLoad = useCallback(map => { mapRef.current = map }, [])

  const handleDragEnd = useCallback(() => {
    const c = mapRef.current?.getCenter()
    if (c && onCenterChange) onCenterChange({ lat: c.lat(), lng: c.lng() })
  }, [onCenterChange])

  const mapCenter = center || { lat: 23.7937, lng: 90.4066 }

  if (loadError || !isLoaded) {
    return (
      <div role="status" className="w-full h-full flex items-center justify-center bg-paper2 px-6 text-center text-sm text-muted">
        {loadError ? 'Couldn’t load the map. You can still book from the list.' : 'Loading map…'}
      </div>
    )
  }

  return (
    <GoogleMap
      mapContainerStyle={{ width: '100%', height: '100%' }}
      center={mapCenter}
      zoom={15}
      options={{
        styles: MAP_STYLE,
        disableDefaultUI: false,
        zoomControl: true,
        fullscreenControl: false,
        streetViewControl: false,
        mapTypeControl: false,
      }}
      onLoad={onLoad}
      onDragEnd={handleDragEnd}
    >
      {spots.map(spot => (
        <MarkerF
          key={spot.id}
          position={{ lat: parseFloat(spot.latitude), lng: parseFloat(spot.longitude) }}
          title={spot.title}
          zIndex={spot.id === selectedId ? 1 : 0}
          onClick={() => { onSelect(spot.id); setOpenId(spot.id) }}
          label={{
            text: `৳${parseFloat(spot.hourly_price).toFixed(0)}`,
            color: '#0E0E0C',
            fontSize: '14px',
            fontWeight: '700',
            fontFamily: '"JetBrains Mono", "Noto Sans Bengali", monospace',
          }}
          icon={{
            path: 'M-16,-16h32a10,10 0 0 1 10,10v12a10,10 0 0 1 -10,10h-32a10,10 0 0 1 -10,-10v-12a10,10 0 0 1 10,-10z',
            fillColor: spot.id === selectedId ? '#C8FF3D' : '#FFFFFF',
            fillOpacity: 1,
            strokeColor: '#0E0E0C',
            strokeWeight: spot.id === selectedId ? 3 : 1.5,
            scale: 1,
          }}
        />
      ))}
      {openSpot && (
        <InfoWindowF
          position={{ lat: parseFloat(openSpot.latitude), lng: parseFloat(openSpot.longitude) }}
          options={{ pixelOffset: new window.google.maps.Size(0, -14) }}
          onCloseClick={() => setOpenId(null)}
        >
          <div className="font-sans text-ink min-w-[180px]">
            <div className="text-sm font-bold">{openSpot.title}</div>
            <div className="text-xs text-muted mt-0.5">{openSpot.address}</div>
            <div className="font-mono text-base font-bold mt-1.5">৳{parseFloat(openSpot.hourly_price).toFixed(0)}/hr</div>
            <button type="button"
              onClick={() => navigate(`/driver/spots/${openSpot.id}`)}
              className="mt-2 w-full min-h-[44px] bg-lime border border-ink rounded-control text-sm font-semibold">
              View space
            </button>
          </div>
        </InfoWindowF>
      )}
    </GoogleMap>
  )
}
