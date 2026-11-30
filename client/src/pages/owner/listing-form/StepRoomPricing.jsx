import Input from '../../../components/ui/Input'
import Select from '../../../components/ui/Select'
import { GENDER_POLICIES, LISTING_LIMITS, PROPERTY_TYPES, ROOM_TYPES } from '../../../utils/constants'
import { t } from '../../../utils/i18n'

// Step 3: the kind of room, who can live there, how many, and the price
function StepRoomPricing({ form, errors, onChange }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Select id="propertyType" name="propertyType" label={t('Property type')} options={PROPERTY_TYPES}
        value={form.propertyType} onChange={onChange} error={errors.propertyType} />
      <Select id="roomType" name="roomType" label={t('Room type')} options={ROOM_TYPES}
        value={form.roomType} onChange={onChange} error={errors.roomType} />
      <Select id="genderPolicy" name="genderPolicy" label={t('Who can live here')} options={GENDER_POLICIES} className="sm:col-span-2"
        value={form.genderPolicy} onChange={onChange} error={errors.genderPolicy} />
      <Input id="capacity" name="capacity" label={t('Capacity (students)')} type="number" min={1} max={LISTING_LIMITS.CAPACITY_MAX}
        value={form.capacity} onChange={onChange} error={errors.capacity} />
      <Input id="availableRooms" name="availableRooms" label={t('Available rooms now')} type="number" min={0} max={form.capacity || LISTING_LIMITS.CAPACITY_MAX}
        value={form.availableRooms} onChange={onChange} error={errors.availableRooms} />
      <Input id="rent" name="rent" label={t('Monthly rent')} type="number" min={1} prefix="$"
        value={form.rent} onChange={onChange} error={errors.rent} />
      <Input id="deposit" name="deposit" label={t('Deposit (optional)')} type="number" min={0} prefix="$"
        value={form.deposit} onChange={onChange} error={errors.deposit} />
    </div>
  )
}

export default StepRoomPricing
