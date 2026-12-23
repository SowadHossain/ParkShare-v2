import { GoogleMap, MarkerF } from '@react-google-maps/api'
import { useGoogleMaps } from '../../../utils/maps.js'

const DHAKA = { lat: 23.7937, lng: 90.4066 }

export default function LocationPicker({ lat, lng, onChange }) {
  const { isLoaded, loadError } = useGoogleMaps()
  const pin = lat && lng ? { lat, lng } : null

  if (loadError || !isLoaded) {
    return (
      <div role="status" className="h-full flex items-center justify-center bg-paper2 px-6 text-center text-sm text-muted">
        {loadError ? 'Couldn’t load the map. Use your current location instead.' : 'Loading map…'}
      </div>
    )
  }
  return (
    <GoogleMap
      mapContainerStyle={{ width: '100%', height: '100%' }}
      center={pin || DHAKA}
      zoom={16}
      onClick={e => onChange({ lat: e.latLng.lat(), lng: e.latLng.lng() })}
      options={{ streetViewControl: false, mapTypeControl: false, fullscreenControl: false }}
    >
      {pin && <MarkerF position={pin} />}
    </GoogleMap>
  )
}
