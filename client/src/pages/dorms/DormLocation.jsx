import { ExternalLink, MapPin, Navigation } from 'lucide-react'
import { getDistanceKm } from '../../utils/distance'

// Address, distance to a university, a small Google Maps preview and a link to open Google Maps.
// university: the student's own university if we know it, otherwise the one the dorm is near.
function DormLocation({ location, university }) {
  const coordinates = `${location.lat},${location.lng}`

  return (
    <section>
      <h2 className="text-xl font-bold">Location</h2>
      <p className="mt-3 flex items-center gap-2 text-neutral-700">
        <MapPin size={16} aria-hidden="true" />
        {location.address}, {location.city}
      </p>
      {university && (
        <p className="mt-1 flex items-center gap-2 font-medium">
          <Navigation size={16} aria-hidden="true" />
          {getDistanceKm(university, location)} km from {university.shortName || university.name}
          <span className="text-sm font-normal text-neutral-500">(straight line)</span>
        </p>
      )}

      {/* Simple embed, no API key needed */}
      <iframe
        title={`Map of ${location.address}`}
        src={`https://maps.google.com/maps?q=${coordinates}&z=15&output=embed`}
        loading="lazy"
        className="mt-4 h-64 w-full rounded-xl border border-neutral-200"
      />
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${coordinates}`}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex items-center gap-2 text-sm font-semibold hover:underline"
      >
        Open in Google Maps
        <ExternalLink size={14} aria-hidden="true" />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </section>
  )
}

export default DormLocation
