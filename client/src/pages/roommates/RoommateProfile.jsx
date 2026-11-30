import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Lock, Mail, Phone, RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Loader from '../../components/ui/Loader'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getRoommate, getRoommateRequests } from '../../services/roommateService'
import { getUniversities } from '../../services/universityService'
import { getProfile } from '../../services/userService'
import { STUDY_YEARS } from '../../utils/constants'
import { getInitials } from '../../utils/getInitials'
import { calculateMatchScore, isRoommateProfileReady } from '../../utils/matchScore'
import MatchLists from './MatchLists'
import RoommateDetails from './RoommateDetails'
import RoommateRequestAction from './RoommateRequestAction'
import { t } from '../../utils/i18n'

// Loads my profile (for the match score), the other student, and our requests, all at the same time
async function loadRoommateProfile(userId) {
  const [profile, universities, roommate, requests] = await Promise.all([getProfile(), getUniversities(), getRoommate(userId), getRoommateRequests()])
  // The request between me and this student, in either direction, if there is one
  const request = [...requests.sent, ...requests.received].find((item) => item.sender._id === userId || item.receiver._id === userId)
  return { profile, universities, roommate, request }
}

function RoommateProfile() {
  const { userId } = useParams() // the other student's id from /roommates/:userId
  const { data, isLoading, error, errorStatus, refetch } = useFetch(() => loadRoommateProfile(userId), [userId])
  // A request sent from this page, so the button changes without loading again
  const [sentRequest, setSentRequest] = useState(null)

  const backLink = (
    <Link to="/roommates" className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-neutral-600 hover:text-black">
      <ArrowLeft size={16} aria-hidden="true" className="rtl:-scale-x-100" />
     {t('Back to matches')}
    </Link>
  )

  if (isLoading) return <DashboardLayout><div className="py-32"><Loader size={36} label={t('Loading this profile')} /></div></DashboardLayout>

  if (errorStatus === 404 || errorStatus === 400) {
    return (
      <DashboardLayout>
        <EmptyState title={t('Student not found')} message={t('This student may have stopped looking for a roommate.')}>{backLink}</EmptyState>
      </DashboardLayout>
    )
  }

  if (error) {
    return (
      <DashboardLayout>
        <Alert type="error">
          <p>{error}</p>
          <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button>
        </Alert>
      </DashboardLayout>
    )
  }

  const { profile, universities, roommate } = data
  // The page stays open when moving to another student, so check the sent request is for this one
  const request = sentRequest?.receiver._id === userId ? sentRequest : data.request
  const firstName = roommate.fullName.split(' ')[0]
  const university = universities.find((item) => item._id === roommate.university)
  const year = STUDY_YEARS.find((item) => item.value === String(roommate.year))
  const isMyProfileReady = isRoommateProfileReady(profile.roommateProfile)
  const match = isMyProfileReady ? calculateMatchScore(profile.roommateProfile, roommate.roommateProfile) : null
  // The server only sends these after a request is accepted. The status check is a second safety.
  const isConnected = request?.status === 'accepted'

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        {backLink}

        <div className="grid items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
          <aside className={[
            'flex',                // Flexbox layout
            'flex-col',            // Stack the children from top to bottom
            'items-center',        // Center the children vertically
            'gap-4',               // Space between the children: 1rem
            'rounded-xl',          // Larger rounded corners
            'border',              // 1px border on all sides
            'border-neutral-200',  // Very light gray border
            'bg-white',            // White background
            'p-6',                 // Space inside, all sides: 1.5rem
            'text-center',         // Center the text
          ].join(' ')}>
            <span className={[
              'flex',            // Flexbox layout
              'h-24',            // Height: 6rem
              'w-24',            // Width: 6rem
              'items-center',    // Center the children vertically
              'justify-center',  // Center the children horizontally
              'rounded-xl',      // Larger rounded corners
              'bg-neutral-100',  // Light gray background
              'text-3xl',        // Very large text
              'font-bold',       // Bold text
            ].join(' ')} aria-hidden="true">{getInitials(roommate.fullName)}</span>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">{firstName}</h1>
              <p className="mt-1 text-sm text-neutral-600">{university?.name}</p>
              <p className="text-sm text-neutral-600">{roommate.major} · {year?.label || t('Year {0}', [roommate.year])}</p>
            </div>
            {match && <span className="rounded-full bg-black px-4 py-1.5 text-sm font-semibold text-white">{t('{0}% match', [match.score])}</span>}

            {isMyProfileReady ? (
              <RoommateRequestAction userId={userId} firstName={firstName} myId={profile._id} request={request} onSent={setSentRequest} />
            ) : (
              <p className="text-sm text-neutral-600">
                <Link to="/student/profile?tab=roommate" className="rounded font-semibold underline">{t('Set up your roommate profile')}</Link> {t('to see your match and send a request.')}
              </p>
            )}

            {isConnected ? (
              <ul className="w-full space-y-2 rounded-lg bg-neutral-50 p-3 text-start text-sm">
                <li><a href={`tel:${roommate.phone}`} className="flex items-center gap-2 rounded font-semibold hover:underline"><Phone size={15} aria-hidden="true" />{roommate.phone}</a></li>
                <li><a href={`mailto:${roommate.email}`} className="flex items-center gap-2 break-all rounded font-semibold hover:underline"><Mail size={15} className="shrink-0" aria-hidden="true" />{roommate.email}</a></li>
              </ul>
            ) : (
              <p className="flex items-start gap-2 text-start text-xs text-neutral-500">
                <Lock size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
               {t('Phone and email stay hidden until a request is accepted.')}
              </p>
            )}

            <Link to={`/report/user/${userId}`} className="rounded text-xs font-medium text-neutral-500 underline hover:text-black">{t('Report user')}</Link>
          </aside>

          <div className="min-w-0 space-y-6">
            <RoommateDetails firstName={firstName} roommateProfile={roommate.roommateProfile} />
            {match && <MatchLists matches={match.matches} differences={match.differences} />}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default RoommateProfile
