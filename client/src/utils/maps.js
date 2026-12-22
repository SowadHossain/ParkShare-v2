import { useJsApiLoader } from '@react-google-maps/api'

const LIBRARIES = ['places']

// The Google loader throws if a second screen asks for different options, so every map goes through here.
export const useGoogleMaps = () => useJsApiLoader({
  googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
  libraries: LIBRARIES,
})
