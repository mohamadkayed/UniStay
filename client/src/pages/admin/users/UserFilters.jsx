import { useState } from 'react'
import { Search } from 'lucide-react'
import Button from '../../../components/ui/Button'
import Select from '../../../components/ui/Select'
import { USER_ROLES, USER_STATUSES } from '../../../utils/constants'
import { t } from '../../../utils/i18n'

// Search box + role and status filters.
// The search runs on Enter or the button, not on every key, so typing "rana" sends 1 request, not 4.
// The two dropdowns apply right away (one choice = one request).
function UserFilters({ search, role, status, onChange }) {
  // What is typed in the box, before the admin presses Enter
  const [searchText, setSearchText] = useState(search)

  const handleSubmit = (event) => {
    event.preventDefault()
    onChange({ search: searchText.trim() })
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_180px_180px]">
      {/* role="search" tells screen readers this form is a search */}
      <form role="search" onSubmit={handleSubmit} className="sm:col-span-2 lg:col-span-1">
        <label htmlFor="userSearch" className="mb-1.5 block text-sm font-medium">{t('Search by name or email')}</label>
        <div className="flex gap-2">
          <input
            id="userSearch"
            type="search"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder={t('e.g. Rana or rana@gmail.com')}
            maxLength={100}
            className="w-full min-w-0 rounded-lg border border-neutral-300 px-3 py-2.5 text-sm placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black"
          />
          <Button type="submit" variant="secondary"><Search size={16} aria-hidden="true" />{t('Search')}</Button>
        </div>
      </form>

      <Select id="roleFilter" label={t('Role')} placeholder={t('All roles')} options={USER_ROLES}
        value={role} onChange={(event) => onChange({ role: event.target.value })} />
      <Select id="statusFilter" label={t('Status')} placeholder={t('All statuses')} options={USER_STATUSES}
        value={status} onChange={(event) => onChange({ status: event.target.value })} />
    </div>
  )
}

export default UserFilters
