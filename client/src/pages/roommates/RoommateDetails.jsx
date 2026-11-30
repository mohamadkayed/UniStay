import { SLEEP_SCHEDULES, STUDY_HABITS } from '../../utils/constants'
import { formatShortDate } from '../../utils/formatDate'
import { formatPrice } from '../../utils/formatPrice'
import { t } from '../../utils/i18n'

function getLabel(list, value) {
  return list.find((item) => item.value === value)?.label || value
}

function DetailBox({ label, value }) {
  return (
    <div className="rounded-lg bg-neutral-50 p-3">
      <dt className="text-xs font-medium text-neutral-500">{label}</dt>
      <dd className="mt-0.5 font-semibold">{value}</dd>
    </div>
  )
}

function RoommateDetails({ firstName, roommateProfile }) {
  const { bio, budget, moveInDate, sleepSchedule, cleanliness, smoking, guests, studyHabits } = roommateProfile

  return (
    <>
      <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
        <h2 className="text-xl font-bold">{t('About {0}', [firstName])}</h2>
        {bio && <p className="mt-3 text-neutral-700">{bio}</p>}
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <DetailBox label={t('Budget')} value={`${formatPrice(budget)} / month`} />
          <DetailBox label={t('Move-in date')} value={formatShortDate(moveInDate)} />
        </dl>
      </section>

      <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
        <h2 className="text-xl font-bold">{t('Lifestyle')}</h2>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm lg:grid-cols-3">
          <DetailBox label={t('Sleep')} value={getLabel(SLEEP_SCHEDULES, sleepSchedule)} />
          <DetailBox label={t('Cleanliness')} value={`${cleanliness} / 5`} />
          <DetailBox label={t('Smoking')} value={smoking ? t('Smoker') : t('Non-smoker')} />
          <DetailBox label={t('Guests')} value={guests ? t('Fine with guests') : t('Prefers no guests')} />
          <DetailBox label={t('Study')} value={getLabel(STUDY_HABITS, studyHabits)} />
        </dl>
      </section>
    </>
  )
}

export default RoommateDetails
