import { OWNER_PROFILE_LIMITS } from '../../utils/constants'
import { t } from '../../utils/i18n'

// A textarea with a live character count, because the bio has a limit of 300 characters
function OwnerBioField({ value, onChange, error }) {
  return (
    <div>
      <label htmlFor="bio" className="mb-1.5 block text-sm font-medium">{t('Short bio')}</label>
      <textarea
        id="bio"
        name="bio"
        rows={4}
        maxLength={OWNER_PROFILE_LIMITS.BIO}
        value={value}
        onChange={onChange}
        placeholder={t('Tell students about you and your place, e.g. how long you have been renting to students.')}
        aria-describedby="bio-count"
        aria-invalid={Boolean(error)}
        className={[
          'w-full',              // Full width
          'rounded-lg',          // Rounded corners
          'border',              // 1px border on all sides
          error ? 'border-red-500' : 'border-neutral-300', // Red border when there is an error
          'px-3',                // Space inside, left and right: 0.75rem
          'py-2.5',              // Space inside, top and bottom: 0.625rem
          'text-sm',             // Small text
          'focus:outline-none',  // Remove the default outline
          'focus:ring-2',        // When focused: 2px ring around it
          'focus:ring-black',    // When focused: black ring
        ].join(' ')}
      />
      <div className="mt-1.5 flex justify-between gap-3 text-sm">
        <span className="text-red-600">{error}</span>
        <span id="bio-count" className="text-neutral-500">{value.length} / {OWNER_PROFILE_LIMITS.BIO}</span>
      </div>
    </div>
  )
}

export default OwnerBioField
