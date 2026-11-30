import { useState } from 'react'
import { ArrowLeft, X } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Loader from '../../components/ui/Loader'
import { refreshAdminBadges } from '../../hooks/useAdminBadges'
import useFetch from '../../hooks/useFetch'
import { getUser } from '../../services/adminService'
import { USER_STATUSES, VERIFICATION_STATUSES } from '../../utils/constants'
import { formatShortDate } from '../../utils/formatDate'
import UserStatusModal from './users/UserStatusModal'
import { t } from '../../utils/i18n'

const COUNT_LABELS = { listings: t('Listings'), requests: t('Requests'), reviews: t('Reviews'), reportsAgainst: t('Reports against them') }

// One user's details, beside the table on desktop and as its own page on phones.
// canChangeStatus is false for admins (the server refuses it too). onStatusChanged reloads the table.
function UserDetailsPanel({ userId, currentAdminId, onClose, onStatusChanged }) {
  const { data: user, isLoading, error, refetch } = useFetch(() => getUser(userId), [userId])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  const handleDone = ({ user: changed, changedListings }) => {
    setIsModalOpen(false)
    const isSuspended = changed.status === 'suspended'
    let listingsText = ''
    if (changedListings === 1) listingsText = isSuspended ? t('1 listing was hidden.') : t('1 listing was shown again.')
    else if (changedListings > 1) listingsText = isSuspended ? t('{0} listings were hidden.', [changedListings]) : t('{0} listings were shown again.', [changedListings])
    const statusLabel = isSuspended ? t('suspended') : t('active')
    setSuccessMessage(`${t('{0} is now {1}.', [changed.fullName, statusLabel])} ${listingsText}`.trim())
    refetch()
    onStatusChanged()
    refreshAdminBadges() // hidden listings can change the "Stale listings" count
  }

  let content
  if (isLoading && !user) content = <div className="py-16"><Loader label={t('Loading the user')} /></div>
  else if (error) content = <Alert type="error">{error}</Alert>
  else {
    const status = USER_STATUSES.find((item) => item.value === user.status)
    const verification = VERIFICATION_STATUSES.find((item) => item.value === user.verificationStatus)
    const canChangeStatus = user.role !== 'admin' && user._id !== currentAdminId
    content = (
      <div className="space-y-5">
        {successMessage && <Alert type="success">{successMessage}</Alert>}
        <div>
          <h2 className="text-xl font-bold">{user.fullName}</h2>
          <p className="break-all text-sm text-neutral-600">{user.email}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge>{t(user.role)}</Badge>
            <Badge variant={status?.badge}>{status?.label || user.status}</Badge>
            {verification && <Badge variant={verification.badge}>{verification.label}</Badge>}
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div><dt className="text-neutral-500">{t('Phone')}</dt><dd className="font-medium">{user.phone || '–'}</dd></div>
          <div><dt className="text-neutral-500">{t('Joined')}</dt><dd className="font-medium">{formatShortDate(user.createdAt)}</dd></div>
          {Object.entries(user.counts).map(([key, value]) => (
            <div key={key} className="rounded-lg bg-neutral-50 p-3">
              <dt className="text-neutral-500">{COUNT_LABELS[key]}</dt>
              <dd className="text-2xl font-extrabold">{value}</dd>
            </div>
          ))}
        </dl>

        {user.status === 'suspended' && (
          <div className="rounded-lg border border-neutral-200 p-3 text-sm">
            <p className="font-semibold">{t('Suspended')} {user.suspendedAt && formatShortDate(user.suspendedAt)}</p>
            <p className="mt-1 text-neutral-600">{user.suspendedReason}</p>
          </div>
        )}

        {canChangeStatus ? (
          <Button variant={user.status === 'suspended' ? 'primary' : 'secondary'} onClick={() => setIsModalOpen(true)} className="w-full">
            {user.status === 'suspended' ? t('Reactivate account') : t('Suspend account')}
          </Button>
        ) : (
          <p className="text-sm text-neutral-500">{t('Admin accounts can\'t be suspended here.')}</p>
        )}
        {/* A new key for each user, so a reason typed for one user never shows for another */}
        <UserStatusModal key={user._id} user={user} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onDone={handleDone} />
      </div>
    )
  }

  return (
    <aside aria-label={t('User details')} className="rounded-xl border border-neutral-200 bg-white p-5 xl:sticky xl:top-6">
      <div className="mb-4 flex items-center justify-between">
        {/* Phones: a "page", so the way back is a Back button. Desktop: a panel, closed with X. */}
        <button type="button" onClick={onClose} className="flex items-center gap-2 rounded text-sm font-semibold xl:hidden">
          <ArrowLeft size={16} aria-hidden="true" className="rtl:-scale-x-100" />{t('Back to users')}
        </button>
        <p className="hidden text-sm font-semibold uppercase tracking-wide text-neutral-500 xl:block">{t('User details')}</p>
        <button type="button" onClick={onClose} aria-label={t('Close the details')} className="hidden rounded-lg p-1.5 hover:bg-neutral-100 xl:block">
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      {content}
    </aside>
  )
}

export default UserDetailsPanel
