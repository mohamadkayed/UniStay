import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCheck, RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Loader from '../../components/ui/Loader'
import useAuth from '../../hooks/useAuth'
import useFetch from '../../hooks/useFetch'
import { getNotifications, markAllAsRead, markAsRead } from '../../services/notificationService'
import { getErrorMessage } from '../../utils/getErrorMessage'
import { isToday } from '../../utils/timeAgo'
import NotificationItem from './NotificationItem'
import { t } from '../../utils/i18n'

function Notifications() {
  const navigate = useNavigate()
  const { setUnreadCount } = useAuth() // keeps the number on the bell in the navbar correct
  const { data, isLoading, error, refetch } = useFetch(() => getNotifications(), [])

  const [activeTab, setActiveTab] = useState('all') // 'all' | 'unread'
  // Read on this page without reloading the list: ids read one by one, or "all read"
  const [readIds, setReadIds] = useState([])
  const [isAllRead, setIsAllRead] = useState(false)
  const [isMarkingAll, setIsMarkingAll] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  if (isLoading) return <div className="py-32"><Loader size={36} label={t('Loading notifications')} /></div>

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <Alert type="error">
          <p>{error}</p>
          <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button>
        </Alert>
      </div>
    )
  }

  // A notification counts as read if the server says so, or if we marked it on this page
  const isRead = (notification) => notification.isRead || isAllRead || readIds.includes(notification._id)
  const unreadTotal = data.notifications.filter((notification) => !isRead(notification)).length
  const visible = data.notifications.filter((notification) => activeTab === 'all' || !isRead(notification))
  // The list is shown in two groups
  const groups = [
    { title: t('Today'), items: visible.filter((notification) => isToday(notification.createdAt)) },
    { title: t('Earlier'), items: visible.filter((notification) => !isToday(notification.createdAt)) },
  ]

  // Click on a notification: mark it as read, then go to the page it points to
  const handleOpen = async (notification) => {
    if (!isRead(notification)) {
      try {
        await markAsRead(notification._id)
        setReadIds([...readIds, notification._id])
        setUnreadCount(unreadTotal - 1)
      } catch {
        // Opening the link matters more than the read mark, so we still continue
      }
    }
    if (notification.link) navigate(notification.link)
  }

  const handleMarkAll = async () => {
    setErrorMessage('')
    setIsMarkingAll(true)
    try {
      await markAllAsRead()
      setIsAllRead(true)
      setUnreadCount(0)
    } catch (markError) {
      setErrorMessage(getErrorMessage(markError, t('Could not mark all as read. Please try again.')))
    } finally {
      setIsMarkingAll(false)
    }
  }

  const tabs = [
    { value: 'all', label: t('All'), count: data.notifications.length },
    { value: 'unread', label: t('Unread'), count: unreadTotal },
  ]

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Notifications')}</h1>
          <p className="mt-2 text-neutral-600">
            {unreadTotal > 0 ? <>{t('You have')} <strong className="text-black">{t('{0} unread', [unreadTotal])}</strong> {t('updates')}</> : t('No unread updates')}
          </p>
        </div>
        <Button variant="secondary" onClick={handleMarkAll} isLoading={isMarkingAll} disabled={unreadTotal === 0} className="self-start sm:self-auto">
          {!isMarkingAll && <CheckCheck size={18} aria-hidden="true" />}
         {t('Mark all as read')}
        </Button>
      </div>

      {errorMessage && <Alert type="error" className="mt-6">{errorMessage}</Alert>}

      <div className="mt-6 inline-flex gap-1 rounded-lg border border-neutral-200 bg-white p-1">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setActiveTab(tab.value)}
            aria-pressed={activeTab === tab.value}
            className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold ${
              activeTab === tab.value ? 'bg-black text-white' : 'text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            {tab.label}
            <span className={`rounded-full px-2 text-xs ${activeTab === tab.value ? 'bg-white/20' : 'bg-neutral-100'}`}>{tab.count}</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="mt-8">
          <EmptyState title={t('You\'re all caught up')} message={t('New replies and updates about your homes will show up here.')} />
        </div>
      ) : (
        groups.filter((group) => group.items.length > 0).map((group) => (
          <section key={group.title} className="mt-8">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">{group.title}</h2>
            <ul className="mt-3 space-y-3">
              {group.items.map((notification) => (
                <NotificationItem key={notification._id} notification={notification}
                  isRead={isRead(notification)} onOpen={handleOpen} />
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  )
}

export default Notifications
