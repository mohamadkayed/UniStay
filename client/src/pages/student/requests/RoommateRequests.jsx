import { RotateCw } from 'lucide-react'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import EmptyState from '../../../components/ui/EmptyState'
import Loader from '../../../components/ui/Loader'
import useFetch from '../../../hooks/useFetch'
import { getRoommateRequests } from '../../../services/roommateService'
import RoommateRequestCard from './RoommateRequestCard'
import { t } from '../../../utils/i18n'

function RoommateRequests() {
  const { data, isLoading, error, refetch } = useFetch(getRoommateRequests, [])

  if (isLoading) return <div className="py-32"><Loader size={36} label={t('Loading your roommate requests')} /></div>

  if (error) {
    return (
      <Alert type="error">
        <p>{error}</p>
        <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button>
      </Alert>
    )
  }

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-xl font-bold">{t('Received')}</h2>
        {data.received.length === 0 ? (
          <div className="mt-4"><EmptyState title={t('No requests received')} message={t('When a student asks to be your roommate, it will show up here.')} /></div>
        ) : (
          <ul className="mt-4 grid gap-4 lg:grid-cols-2">
            {data.received.map((request) => <RoommateRequestCard key={request._id} request={request} isReceived />)}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-xl font-bold">{t('Sent')}</h2>
        {data.sent.length === 0 ? (
          <div className="mt-4"><EmptyState title={t('No requests sent')} message={t('Requests you send to other students will show up here.')} /></div>
        ) : (
          <ul className="mt-4 grid gap-4 lg:grid-cols-2">
            {data.sent.map((request) => <RoommateRequestCard key={request._id} request={request} isReceived={false} />)}
          </ul>
        )}
      </section>
    </div>
  )
}

export default RoommateRequests
