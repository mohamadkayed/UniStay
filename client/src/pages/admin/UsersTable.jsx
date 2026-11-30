import { useSearchParams } from 'react-router-dom'
import { RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import DataTable from '../../components/ui/DataTable'
import Loader from '../../components/ui/Loader'
import Pagination from '../../components/ui/Pagination'
import useAuth from '../../hooks/useAuth'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getUsers } from '../../services/adminService'
import { USER_STATUSES } from '../../utils/constants'
import { formatShortDate } from '../../utils/formatDate'
import UserDetailsPanel from './UserDetailsPanel'
import UserFilters from './users/UserFilters'
import { plural, t } from '../../utils/i18n'

// Screen 31: every account, with search and filters. A click on a row opens the user's details.
// The filters, the page and the open user live in the URL (?search=rana&role=owner&user=<id>),
// so Back, refresh and a shared link all show the same view.
function UsersTable() {
  const { user: currentAdmin } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('search') || ''
  const role = searchParams.get('role') || ''
  const status = searchParams.get('status') || ''
  const page = Number(searchParams.get('page')) || 1
  const selectedId = searchParams.get('user') || ''

  const { data, isLoading, error, refetch } = useFetch(() => getUsers({ search, role, status, page }), [search, role, status, page])

  // Changes some URL values and keeps the others. Empty values are removed, so the URL stays short.
  const updateParams = (changes) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
    setSearchParams(next)
  }
  // A new search or filter starts again from page 1
  const handleFilterChange = (changes) => updateParams({ ...changes, page: '' })
  const openUser = (row) => updateParams({ user: row._id })

  const columns = [
    {
      key: 'fullName',
      label: t('Name'),
      // A real button, so keyboard users can open the details too (Tab + Enter)
      render: (row) => (
        <button type="button" onClick={(event) => { event.stopPropagation(); openUser(row) }} className="rounded text-start font-semibold hover:underline">
          {row.fullName}
        </button>
      ),
    },
    { key: 'email', label: t('Email'), render: (row) => <span className="break-all text-neutral-600">{row.email}</span> },
    { key: 'role', label: t('Role'), render: (row) => <span className="capitalize">{t(row.role)}</span> },
    {
      key: 'status',
      label: t('Status'),
      render: (row) => {
        const item = USER_STATUSES.find((entry) => entry.value === row.status)
        return <Badge variant={item?.badge}>{item?.label || row.status}</Badge>
      },
    },
    // Only owners can be verified, so students and admins show a dash
    { key: 'isVerified', label: t('Verified'), render: (row) => (row.isVerified === null ? '–' : row.isVerified ? t('Yes') : t('No')) },
    { key: 'createdAt', label: t('Joined'), render: (row) => <span className="whitespace-nowrap">{formatShortDate(row.createdAt)}</span> },
  ]

  let list
  if (isLoading && !data) list = <div className="py-24"><Loader size={32} label={t('Loading users')} /></div>
  else if (error) {
    list = (
      <Alert type="error">
        <p>{error}</p>
        <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button>
      </Alert>
    )
  } else {
    list = (
      <>
        <p className="text-sm text-neutral-500">{plural(data.total, '1 user', '{0} users')}</p>
        <DataTable caption={t('Users')} columns={columns} rows={data.users} onRowClick={openUser} selectedId={selectedId}
          emptyTitle={t('No users found')} emptyMessage={t('Try another name or email, or clear the filters.')} />
        <Pagination currentPage={page} totalPages={data.pages} onPageChange={(nextPage) => updateParams({ page: String(nextPage) })} />
      </>
    )
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Phones show either the list or the details "page", never both */}
        <div className={`space-y-6 ${selectedId ? 'hidden xl:block' : ''}`}>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">{t('Users')}</h1>
            <p className="mt-2 text-neutral-600">{t('Find any account, check its activity, and suspend or reactivate it.')}</p>
          </div>
          {/* key: when the URL's search changes (Back button), the box shows it again */}
          <UserFilters key={search} search={search} role={role} status={status} onChange={handleFilterChange} />
        </div>

        <div className={`grid items-start gap-6 ${selectedId ? 'xl:grid-cols-[minmax(0,1fr)_320px]' : ''}`}>
          <section aria-label={t('User list')} className={`min-w-0 space-y-3 ${selectedId ? 'hidden xl:block' : ''}`}>{list}</section>
          {selectedId && (
            <UserDetailsPanel key={selectedId} userId={selectedId} currentAdminId={currentAdmin._id}
              onClose={() => updateParams({ user: '' })} onStatusChanged={refetch} />
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}

export default UsersTable
