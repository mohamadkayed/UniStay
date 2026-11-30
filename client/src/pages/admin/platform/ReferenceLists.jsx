import Alert from '../../../components/ui/Alert'
import { AMENITIES, CITIES, REPORT_REASONS, ROOM_TYPES } from '../../../utils/constants'
import { t } from '../../../utils/i18n'

// Read-only: these lists are in the code (utils/constants.js, and the matching server rules),
// so changing one is a code change. An admin settings page for them is out of scope.
const LISTS = [
  { title: t('Cities'), items: CITIES.map((city) => t(city)) },
  { title: t('Room types'), items: ROOM_TYPES.map((item) => item.label) },
  { title: t('Amenities'), items: AMENITIES.map((item) => item.label) },
  { title: t('Report reasons: dorms'), items: REPORT_REASONS.dorm.map((item) => item.label) },
  { title: t('Report reasons: users'), items: REPORT_REASONS.user.map((item) => item.label) },
]

function ReferenceLists() {
  return (
    <div className="space-y-6">
      <Alert type="info">{t('These lists are fixed in the code (constants.js and the server rules). Changing one is a code change, not a setting.')}</Alert>
      <div className="grid gap-4 sm:grid-cols-2">
        {LISTS.map((list) => (
          <section key={list.title} className="rounded-xl border border-neutral-200 bg-white p-5">
            <h2 className="flex items-baseline justify-between gap-2 font-bold">
              {list.title}<span className="text-sm font-normal text-neutral-500">{list.items.length}</span>
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {list.items.map((item) => <li key={item} className="rounded-full bg-neutral-100 px-3 py-1 text-sm">{item}</li>)}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}

export default ReferenceLists
