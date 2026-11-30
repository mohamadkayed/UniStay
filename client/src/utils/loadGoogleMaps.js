import { LANGUAGE } from './i18n'

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
export const MAP_ID = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID || 'DEMO_MAP_ID' // pins need a Map ID

// The download starts the first time a map is shown, and every later map reuses the same one.
let loadingPromise = null

// Adds Google's <script> to the page once (no npm package), then resolves to window.google.maps.
// Rejects when the key is missing or the script cannot be downloaded, so the map can show a message instead.
export function loadGoogleMaps() {
  if (!API_KEY) return Promise.reject(new Error('The Google Maps key is missing in .env'))

  if (!loadingPromise) {
    loadingPromise = new Promise((resolve, reject) => {
      // Google calls this function by its name when the script is ready
      window.initUniStayMaps = () => resolve(window.google.maps)

      const script = document.createElement('script')
      // libraries=marker gives the pins (AdvancedMarkerElement); loading=async is what Google recommends.
      // language: the map buttons and place names in the language the user chose
      script.src = `https://maps.googleapis.com/maps/api/js?key=${API_KEY}&libraries=marker&loading=async&language=${LANGUAGE}&callback=initUniStayMaps`
      script.async = true
      script.onerror = () => {
        loadingPromise = null // let the next map try again (e.g. the internet came back)
        reject(new Error('Could not load Google Maps'))
      }
      document.head.appendChild(script)
    })
  }
  return loadingPromise
}
