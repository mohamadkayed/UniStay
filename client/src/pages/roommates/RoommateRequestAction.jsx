import { useState } from 'react'
import { Link } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import SendRequestForm from './SendRequestForm'
import { t } from '../../utils/i18n'

const STATUS_CLASSES = 'w-full rounded-lg border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm font-semibold'

// Shows what the student can do now, depending on the request between the two of them
function RoommateRequestAction({ userId, firstName, myId, request, onSent }) {
  const [isModalOpen, setIsModalOpen] = useState(false)

  // request?.status: the "?." avoids an error when there is no request yet
  if (request?.status === 'accepted') return <p className={STATUS_CLASSES}>{t('Connected')}</p>
  if (request?.status === 'declined') return <p className={STATUS_CLASSES}>{t('Request declined')}</p>

  if (request?.status === 'pending') {
    if (request.sender._id === myId) return <p className={STATUS_CLASSES}>{t('Request sent')}</p>
    // The other student sent it to me: go and answer it
    return (
      <Link to="/student/requests?tab=roommate" className={[
        'w-full',                // Full width
        'rounded-lg',            // Rounded corners
        'bg-black',              // Black background
        'px-4',                  // Space inside, left and right: 1rem
        'py-2.5',                // Space inside, top and bottom: 0.625rem
        'text-sm',               // Small text
        'font-semibold',         // Semi-bold text
        'text-white',            // White text
        'hover:bg-neutral-800',  // On hover: dark gray background
      ].join(' ')}>
        {t('{0} sent you a request', [firstName])}
      </Link>
    )
  }

  // No request yet: close the popup and tell the parent page, so the button changes to "Request sent"
  const handleSent = (newRequest) => {
    setIsModalOpen(false)
    onSent(newRequest)
  }

  return (
    <>
      <Button className="w-full" onClick={() => setIsModalOpen(true)}>
        <UserPlus size={16} aria-hidden="true" />
       {t('Send roommate request')}
      </Button>

      <Modal isOpen={isModalOpen} title={t('Send a request to {0}', [firstName])} onClose={() => setIsModalOpen(false)}>
        <SendRequestForm userId={userId} firstName={firstName} onSent={handleSent} onCancel={() => setIsModalOpen(false)} />
      </Modal>
    </>
  )
}

export default RoommateRequestAction
