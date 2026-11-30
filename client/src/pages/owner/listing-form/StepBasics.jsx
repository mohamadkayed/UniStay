import Input from '../../../components/ui/Input'
import Textarea from '../../../components/ui/Textarea'
import { LISTING_LIMITS } from '../../../utils/constants'
import { t } from '../../../utils/i18n'

// Step 1: what the place is called and how the owner describes it
function StepBasics({ form, errors, onChange }) {
  return (
    <div className="space-y-5">
      <Input id="title" name="title" label={t('Listing title')} placeholder={t('e.g. Sunny single room near LIU Beirut')}
        maxLength={LISTING_LIMITS.TITLE_MAX} value={form.title} onChange={onChange} error={errors.title} />
      <Textarea id="description" name="description" label={t('Description')} rows={7}
        placeholder={t('Describe the room, the building, the neighborhood and who it suits best.')}
        hint={t('At least {0} characters.', [LISTING_LIMITS.DESCRIPTION_MIN])}
        maxLength={LISTING_LIMITS.DESCRIPTION_MAX} value={form.description} onChange={onChange} error={errors.description} />
    </div>
  )
}

export default StepBasics
