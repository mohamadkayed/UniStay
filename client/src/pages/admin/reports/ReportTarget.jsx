import { Link } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import Badge from '../../../components/ui/Badge'
import { t } from '../../../utils/i18n'

const linkClasses = 'inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-2 hover:underline'

// What was reported, with links to look closer: a listing opens in the admin's preview (any status, even hidden),
// a user opens in User management.
function ReportTarget({ report }) {
  const { target, targetType } = report

  let body
  if (target.isDeleted) {
    body = <p className="text-sm text-neutral-600">{t('This {0} no longer exists. You can only close the report without an action.', [t(targetType === 'listing' ? 'dorm' : targetType)])}</p>
  } else if (targetType === 'listing') {
    body = (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-lg font-bold">{target.name}</p>
          {target.isHidden && <Badge variant="danger">{t('Hidden')}</Badge>}
          {target.status !== 'approved' && <Badge>{target.status}</Badge>}
        </div>
        {target.city && <p className="text-sm text-neutral-600">{t(target.city)}</p>}
        <p className="text-sm">
         {t('Owner:')} <span className="font-semibold">{target.owner.fullName}</span>
          {target.owner.status === 'suspended' && <span className="ms-2"><Badge variant="danger">{t('Suspended')}</Badge></span>}
        </p>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <Link to={`/admin/moderation/${target._id}`} className={linkClasses}><ExternalLink size={15} aria-hidden="true" />{t('Open the listing')}</Link>
          <Link to={`/admin/users?user=${target.owner._id}`} className={linkClasses}><ExternalLink size={15} aria-hidden="true" />{t('Open the owner')}</Link>
        </div>
      </div>
    )
  } else if (targetType === 'user') {
    body = (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-lg font-bold">{target.name}</p>
          <Badge>{target.role}</Badge>
          {target.status === 'suspended' && <Badge variant="danger">{t('Suspended')}</Badge>}
        </div>
        <p className="break-all text-sm text-neutral-600">{target.email}</p>
        <Link to={`/admin/users?user=${target._id}`} className={linkClasses}><ExternalLink size={15} aria-hidden="true" />{t('Open the user')}</Link>
      </div>
    )
  } else {
    body = (
      <div className="space-y-2">
        <p className="font-bold">{target.name}</p>
        <p className="text-sm text-neutral-700">“{target.comment}”</p>
      </div>
    )
  }

  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-5">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-500">{t('Reported')} {targetType === 'listing' ? 'dorm' : targetType}</h2>
      {body}
    </section>
  )
}

export default ReportTarget
