import Input from '../../../components/ui/Input'
import Textarea from '../../../components/ui/Textarea'
import { LISTING_LIMITS } from '../../../utils/constants'

// Step 1: what the place is called and how the owner describes it
function StepBasics({ form, errors, onChange }) {
  return (
    <div className="space-y-5">
      <Input id="title" name="title" label="Listing title" placeholder="e.g. Sunny single room near LIU Beirut"
        maxLength={LISTING_LIMITS.TITLE_MAX} value={form.title} onChange={onChange} error={errors.title} />
      <Textarea id="description" name="description" label="Description" rows={7}
        placeholder="Describe the room, the building, the neighborhood and who it suits best."
        hint={`At least ${LISTING_LIMITS.DESCRIPTION_MIN} characters.`}
        maxLength={LISTING_LIMITS.DESCRIPTION_MAX} value={form.description} onChange={onChange} error={errors.description} />
    </div>
  )
}

export default StepBasics
