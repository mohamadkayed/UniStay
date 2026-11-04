import CheckboxGroup from '../../../components/ui/CheckboxGroup'
import Input from '../../../components/ui/Input'
import Select from '../../../components/ui/Select'
import { MAX_DORMS_TO_COMPARE, WEEKS_PER_MONTH } from '../../../utils/commute'

function CommuteControls({ universities, universityId, onUniversityChange, tripsPerWeek, onTripsChange, dorms, chosenDormIds, onDormsChange }) {
  return (
    <section className="space-y-5 rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        {/* The empty choice is only needed while no university is chosen */}
        <Select id="university" label="To university" placeholder={universityId ? null : 'Choose a university'}
          options={universities.map((item) => ({ value: item._id, label: item.name }))}
          value={universityId} onChange={(event) => onUniversityChange(event.target.value)} />
        <div>
          <Input id="tripsPerWeek" label="One-way trips per week" type="number" min="0"
            error={Number(tripsPerWeek) > 0 ? '' : 'Enter at least 1 trip to see real costs.'}
            value={tripsPerWeek} onChange={(event) => onTripsChange(event.target.value)} />
          <p className="mt-1.5 text-xs text-neutral-500">5 days × 2 ways = 10. A month counts as {WEEKS_PER_MONTH} weeks.</p>
        </div>
      </div>

      {dorms.length > 0 && (
        <CheckboxGroup label={`Homes to compare (up to ${MAX_DORMS_TO_COMPARE})`} maxSelected={MAX_DORMS_TO_COMPARE}
          options={dorms.map((dorm) => ({ value: dorm._id, label: dorm.title }))}
          selected={chosenDormIds} onChange={onDormsChange} />
      )}
    </section>
  )
}

export default CommuteControls
