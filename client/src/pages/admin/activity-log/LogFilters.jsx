import { useState } from 'react'
import Button from '../../../components/ui/Button'
import Input from '../../../components/ui/Input'
import Select from '../../../components/ui/Select'
import { LOG_ACTIONS } from '../../../utils/constants'
import { t } from '../../../utils/i18n'

// Action type, admin, and a date range. The two dropdowns apply right away;
// the dates apply with the button, so picking the first date doesn't search with half a range.
function LogFilters({ action, adminId, from, to, admins, onChange }) {
  const [dates, setDates] = useState({ from, to })
  const [dateError, setDateError] = useState('')

  const handleDates = (event) => {
    event.preventDefault()
    // "YYYY-MM-DD" text compares like the dates themselves
    if (dates.from && dates.to && dates.from > dates.to) {
      setDateError(t('The end date is before the start date'))
      return
    }
    setDateError('')
    onChange({ from: dates.from, to: dates.to })
  }

  const clearAll = () => {
    setDates({ from: '', to: '' })
    setDateError('')
    onChange({ action: '', admin: '', from: '', to: '' })
  }

  return (
    <div className="space-y-3 rounded-xl border border-neutral-200 bg-white p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Select id="logAction" label={t('Action')} placeholder={t('All actions')} value={action}
          options={LOG_ACTIONS.map((item) => ({ value: item.value, label: item.label }))} onChange={(event) => onChange({ action: event.target.value })} />
        <Select id="logAdmin" label={t('Admin')} placeholder={t('All admins')} value={adminId}
          options={admins.map((admin) => ({ value: admin._id, label: admin.fullName }))} onChange={(event) => onChange({ admin: event.target.value })} />
      </div>
      <form onSubmit={handleDates} noValidate className="grid items-start gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <Input id="logFrom" type="date" label={t('From')} value={dates.from} max={dates.to || undefined}
          onChange={(event) => setDates({ ...dates, from: event.target.value })} />
        <Input id="logTo" type="date" label={t('To')} value={dates.to} min={dates.from || undefined} error={dateError}
          onChange={(event) => setDates({ ...dates, to: event.target.value })} />
        <div className="flex gap-2 sm:mt-7">
          <Button type="submit" variant="secondary">{t('Apply dates')}</Button>
          <Button variant="ghost" onClick={clearAll}>{t('Clear')}</Button>
        </div>
      </form>
    </div>
  )
}

export default LogFilters
