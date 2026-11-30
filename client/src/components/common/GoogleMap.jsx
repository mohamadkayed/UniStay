import { useEffect, useRef, useState } from 'react'
import { MapPinOff } from 'lucide-react'
import { loadGoogleMaps, MAP_ID } from '../../utils/loadGoogleMaps'
import { t } from '../../utils/i18n'

// Pin colors: the dorm is black, a campus is white with a black border (monochrome like the rest of the site)
const PIN_STYLES = {
  dorm: { background: '#000000', borderColor: '#000000', glyphColor: '#ffffff' },
  campus: { background: '#ffffff', borderColor: '#000000', glyphColor: '#000000' },
}

// A Google map with pins. markers: [{ position: { lat, lng }, title, type: 'dorm' or 'campus' }]
// center: where the map starts when there are no pins yet (otherwise the first pin).
// With onPick, the dorm pin can be dragged and a click on the map moves it there: onPick({ lat, lng }) is called
// (used by the owner to set the dorm's position).
function GoogleMap({ markers, center, onPick, zoom = 15, label, className = 'h-64' }) {
  const containerRef = useRef(null) // the <div> Google draws the map into
  const onPickRef = useRef(onPick) // always the newest onPick, so old pin events never use old form values
  const [map, setMap] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    onPickRef.current = onPick
  })

  // 1. Load Google Maps and create the map once
  useEffect(() => {
    let isCancelled = false
    loadGoogleMaps()
      .then((maps) => {
        if (isCancelled) return
        setMap(new maps.Map(containerRef.current, { center: markers[0]?.position || center, zoom, mapId: MAP_ID, streetViewControl: false }))
      })
      .catch(() => { if (!isCancelled) setErrorMessage(t('The map could not be loaded.')) })
    return () => { isCancelled = true }
    // Only once: later changes are handled by the effect below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 2. Draw the pins again when they change (e.g. the owner types new coordinates)
  const markersKey = JSON.stringify(markers)
  useEffect(() => {
    if (!map) return
    const { AdvancedMarkerElement, PinElement } = window.google.maps.marker
    const isPicker = Boolean(onPickRef.current)

    const pins = markers.map((marker) => {
      const isDraggable = isPicker && marker.type === 'dorm'
      const pin = new AdvancedMarkerElement({
        map,
        position: marker.position,
        title: marker.title,
        content: new PinElement(PIN_STYLES[marker.type] || PIN_STYLES.dorm).element,
        gmpDraggable: isDraggable,
      })
      // After a drag, the pin's new position goes back to the form
      if (isDraggable) {
        pin.addListener('dragend', (event) => onPickRef.current({ lat: event.latLng.lat(), lng: event.latLng.lng() }))
      }
      return pin
    })

    // Two pins or more (dorm + campus): zoom out so all of them are visible.
    // Not while the owner is placing the pin: the map would jump on every click.
    if (markers.length > 1 && !isPicker) {
      const bounds = new window.google.maps.LatLngBounds()
      markers.forEach((marker) => bounds.extend(marker.position))
      map.fitBounds(bounds, 48)
    } else if (markers.length > 0) {
      map.panTo(markers[0].position)
    }

    // A click on the map moves the dorm pin there
    const clickListener = isPicker
      ? map.addListener('click', (event) => onPickRef.current({ lat: event.latLng.lat(), lng: event.latLng.lng() }))
      : null

    // Remove the old pins and the click listener before drawing the new ones
    return () => {
      pins.forEach((pin) => { pin.map = null })
      if (clickListener) clickListener.remove()
    }
    // markersKey stands for markers (a new array on every render)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, markersKey])

  if (errorMessage) {
    return (
      <div className={`flex flex-col items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 text-sm text-neutral-500 ${className}`}>
        <MapPinOff size={24} aria-hidden="true" />
        {errorMessage}
      </div>
    )
  }

  // role="region" + aria-label so screen readers can name the map
  return <div ref={containerRef} role="region" aria-label={label} className={`rounded-xl border border-neutral-200 bg-neutral-100 ${className}`} />
}

export default GoogleMap
