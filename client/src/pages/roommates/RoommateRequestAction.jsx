import { useState } from 'react'
import { Link } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import SendRequestForm from './SendRequestForm'

const STATUS_CLASSES = 'w-full rounded-lg border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm font-semibold'

// Shows what the student can do now, depending on the request between the two of them
function RoommateRequestAction({ userId, firstName, myId, request, onSent }) {
  const [isModalOpen, setIsModalOpen] = useState(false)

  if (request?.status === 'accepted') return <p className={STATUS_CLASSES}>Connected</p>
  if (request?.status === 'declined') return <p className={STATUS_CLASSES}>Request declined</p>

  if (request?.status === 'pending') {
    if (request.sender._id === myId) return <p className={STATUS_CLASSES}>Request sent</p>
    return (
      <Link to="/student/requests?tab=roommate" className="w-full rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800">
        {firstName} sent you a request
      </Link>
    )
  }

  const handleSent = (newRequest) => {
    setIsModalOpen(false)
    onSent(newRequest)
  }

  return (
    <>
      <Button className="w-full" onClick={() => setIsModalOpen(true)}>
        <UserPlus size={16} aria-hidden="true" />
        Send roommate request
      </Button>

      <Modal isOpen={isModalOpen} title={`Send a request to ${firstName}`} onClose={() => setIsModalOpen(false)}>
        <SendRequestForm userId={userId} firstName={firstName} onSent={handleSent} onCancel={() => setIsModalOpen(false)} />
      </Modal>
    </>
  )
}

export default RoommateRequestAction
