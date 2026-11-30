import { MapPin, Navigation } from 'lucide-react'
import GoogleMap from '../../components/common/GoogleMap'
import { getDistanceKm } from '../../utils/distance'
import { t } from '../../utils/i18n'

// Address, distance to a university, and a Google map with the dorm (black pin) and the campus (white pin).
// university: the student's own university if we know it, otherwise the one the dorm is near.
function DormLocation({ location, university }) {
  // A draft may not have its map position yet: then there is no distance and no map
  const hasPosition = location.lat !== undefined && location.lng !== undefined
  const address = [location.address, t(location.city)].filter(Boolean).join(', ')

  return (
    <section>
      <h2 className="text-xl font-bold">{t('Location')}</h2>
      <p className="mt-3 flex items-center gap-2 text-neutral-700">
        <MapPin size={16} aria-hidden="true" />
        {address}
      </p>
      {university && hasPosition && (
        <p className="mt-1 flex items-center gap-2 font-medium">
          <Navigation size={16} aria-hidden="true" />
          {t('{0} km from', [getDistanceKm(university, location)])} {university.shortName || university.name}
          <span className="text-sm font-normal text-neutral-500">{t('(straight line)')}</span>
        </p>
      )}

      {hasPosition && (
        <>
          <GoogleMap label={t('Map of {0}', [address])} className="mt-4 h-72" markers={[
            { position: { lat: location.lat, lng: location.lng }, title: t('This dorm'), type: 'dorm' },
            // The campus pin only when we know which university to show
            ...(university ? [{ position: { lat: university.lat, lng: university.lng }, title: university.name, type: 'campus' }] : []),
          ]} />
          {university && (
            <p className="mt-2 flex gap-4 text-xs text-neutral-500">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-black" aria-hidden="true" />{t('This dorm')}</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full border border-black bg-white" aria-hidden="true" />{university.shortName || university.name}</span>
            </p>
          )}
        </>
      )}
    </section>
  )
}

export default DormLocation
