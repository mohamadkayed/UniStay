import AmenitiesList from '../../components/common/AmenitiesList'
import { PROPERTY_TYPES } from '../../utils/constants'
import DormLocation from './DormLocation'
import { plural, t } from '../../utils/i18n'

// The information part of a dorm page: facts, description, amenities, rules and location.
// It only needs the dorm, so the public page (DormDetails) and the owner's preview (ListingPreview) both use it.
// A draft can be half filled, so every part skips what is missing instead of showing "undefined".
function DormInfoSections({ dorm, university }) {
  const facts = [
    dorm.capacity && { label: t('Capacity'), value: plural(dorm.capacity, '1 student', '{0} students') },
    dorm.minLeaseMonths && { label: t('Minimum lease'), value: plural(dorm.minLeaseMonths, '1 month', '{0} months') },
    dorm.propertyType && { label: t('Property'), value: PROPERTY_TYPES.find((item) => item.value === dorm.propertyType)?.label || dorm.propertyType },
  ].filter(Boolean) // drops the facts that were false (missing)

  return (
    <div className="space-y-10">
      {facts.length > 0 && (
        <dl className="grid grid-cols-3 gap-3">
          {facts.map((fact) => (
            <div key={fact.label} className="rounded-lg bg-neutral-50 p-3">
              <dt className="text-xs text-neutral-500">{fact.label}</dt>
              <dd className="mt-1 font-semibold">{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {dorm.description && (
        <section>
          <h2 className="text-xl font-bold">{t('About this home')}</h2>
          {/* whitespace-pre-line keeps the owner's line breaks */}
          <p className="mt-3 whitespace-pre-line leading-relaxed text-neutral-700">{dorm.description}</p>
        </section>
      )}

      {dorm.amenities.length > 0 && (
        <section>
          <h2 className="text-xl font-bold">{t('Amenities')}</h2>
          <div className="mt-4"><AmenitiesList amenities={dorm.amenities} /></div>
        </section>
      )}

      {dorm.rules.length > 0 && (
        <section>
          <h2 className="text-xl font-bold">{t('House rules')}</h2>
          <ul className="mt-3 list-disc space-y-1.5 ps-5 text-neutral-700">
            {dorm.rules.map((rule) => <li key={rule}>{rule}</li>)}
          </ul>
        </section>
      )}

      {dorm.location && <DormLocation location={dorm.location} university={university} />}
    </div>
  )
}

export default DormInfoSections
