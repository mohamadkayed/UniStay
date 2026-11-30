import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCheck, RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Loader from '../../components/ui/Loader'
import Pagination from '../../components/ui/Pagination'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { confirmAvailability, getMyListings } from '../../services/ownerService'
import { getErrorMessage } from '../../utils/getErrorMessage'
import AvailabilityRow from './availability/AvailabilityRow'
import { t } from '../../utils/i18n'

// What the server has now, in the shape the row edits. Older listings may not have availableRooms yet.
function getSavedChoice(listing) {
  return { isAvailable: listing.isAvailable, availableRooms: String(listing.availableRooms ?? (listing.isAvailable ? 1 : 0)) }
}

// Text from the input → a whole number, or an error message
function checkRooms(choice, listing) {
  const rooms = Number(choice.availableRooms)
  if (choice.availableRooms.trim() === '' || !Number.isInteger(rooms) || rooms < 0) return t('Enter 0 or more')
  if (listing.capacity && rooms > listing.capacity) return t('At most {0}', [listing.capacity])
  return ''
}

// /owner/availability: every live listing, so the owner can confirm them all in one visit
function AvailabilityConfirm() {
  // One page of live listings (10 at a time)
  const [page, setPage] = useState(1)
  const { data, isLoading, error, refetch } = useFetch(() => getMyListings({ status: 'approved', page }), [page])
  const [searchParams] = useSearchParams()
  const highlightedId = searchParams.get('listing') // ?listing=<id> from the dashboard or My listings
  const [updatedListings, setUpdatedListings] = useState({}) // id → the listing the server sent back
  const [choices, setChoices] = useState({}) // id → what the owner changed, before confirming
  const [rowErrors, setRowErrors] = useState({})
  const [savingIds, setSavingIds] = useState([])
  const [message, setMessage] = useState(null) // { type, text }

  if (isLoading && !data) return <DashboardLayout><div className="py-32"><Loader size={36} label={t('Loading your listings')} /></div></DashboardLayout>
  if (error) {
    return (
      <DashboardLayout>
        <Alert type="error"><p>{error}</p><Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button></Alert>
      </DashboardLayout>
    )
  }

  // The server's answer replaces the loaded listing, so the "last confirmed" date updates without a reload
  const listings = data.listings.map((listing) => updatedListings[listing._id] || listing)
  const getChoice = (listing) => choices[listing._id] || getSavedChoice(listing)
  const isUnchanged = (listing) => JSON.stringify(getChoice(listing)) === JSON.stringify(getSavedChoice(listing))
  const unchangedListings = listings.filter(isUnchanged)

  const handleChange = (listing, changes) => setChoices({ ...choices, [listing._id]: { ...getChoice(listing), ...changes } })

  // Confirms a list of listings at the same time. Resolves to how many worked.
  const confirmListings = async (toConfirm) => {
    const errors = {}
    toConfirm.forEach((listing) => {
      const roomsError = checkRooms(getChoice(listing), listing)
      if (roomsError) errors[listing._id] = roomsError
    })
    setRowErrors(errors)
    if (Object.keys(errors).length > 0) return 0

    setMessage(null)
    setSavingIds(toConfirm.map((listing) => listing._id))
    // Each one resolves to { id, saved } or { id, error }, so one failure doesn't stop the others
    const results = await Promise.all(toConfirm.map(async (listing) => {
      const choice = getChoice(listing)
      try {
        return { id: listing._id, saved: await confirmAvailability(listing._id, choice.isAvailable, Number(choice.availableRooms)) }
      } catch (confirmError) {
        return { id: listing._id, error: getErrorMessage(confirmError, t('Could not confirm')) }
      }
    }))
    setSavingIds([])
    setRowErrors(Object.fromEntries(results.filter((result) => result.error).map((result) => [result.id, result.error])))

    const saved = results.filter((result) => result.saved).map((result) => result.saved)
    const newUpdated = { ...updatedListings }
    const newChoices = { ...choices }
    saved.forEach((listing) => {
      newUpdated[listing._id] = listing
      delete newChoices[listing._id] // back in sync with the server
    })
    setUpdatedListings(newUpdated)
    setChoices(newChoices)
    return saved.length
  }

  const handleConfirmOne = async (listing) => {
    if (await confirmListings([listing])) setMessage({ type: 'success', text: t('"{0}" is confirmed. Students see it was checked today.', [listing.title]) })
  }

  const handleConfirmAll = async () => {
    const count = await confirmListings(unchangedListings)
    if (count) setMessage({ type: 'success', text: count === 1 ? t('1 listing was confirmed as it is.') : t('{0} listings were confirmed as they are.', [count]) })
    if (count < unchangedListings.length) setMessage({ type: 'error', text: t('Some listings could not be confirmed. See the messages below.') })
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Confirm availability')}</h1>
            <p className="mt-2 text-neutral-600">{t('Students trust listings that were checked recently. Confirm yours at least once a month.')}</p>
          </div>
          {listings.length > 0 && (
            <Button onClick={handleConfirmAll} disabled={unchangedListings.length === 0 || savingIds.length > 0}>
              <CheckCheck size={16} aria-hidden="true" />{t('Confirm all unchanged on this page ({0})', [unchangedListings.length])}
            </Button>
          )}
        </div>

        {message && <Alert type={message.type}>{message.text}</Alert>}

        {listings.length === 0 ? (
          <EmptyState title={t('No live listings')} message={t('Only approved listings need their availability confirmed.')}>
            <Link to="/owner/listings" className="rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800">{t('Go to my listings')}</Link>
          </EmptyState>
        ) : (
          <ul className="space-y-3">
            {listings.map((listing) => (
              <AvailabilityRow key={listing._id} listing={listing} choice={getChoice(listing)} isHighlighted={listing._id === highlightedId}
                isSaving={savingIds.includes(listing._id)} error={rowErrors[listing._id]}
                onChange={(changes) => handleChange(listing, changes)} onConfirm={() => handleConfirmOne(listing)} />
            ))}
          </ul>
        )}

        <Pagination currentPage={page} totalPages={data.pages} onPageChange={(newPage) => { setPage(newPage); window.scrollTo({ top: 0, behavior: 'smooth' }) }} />
      </div>
    </DashboardLayout>
  )
}

export default AvailabilityConfirm
