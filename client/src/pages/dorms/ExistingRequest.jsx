import { Link } from 'react-router-dom'
import { MessageSquare } from 'lucide-react'
import { t } from '../../utils/i18n'

// Shown instead of the request form when the student already has an open request for this dorm,
// so they continue the same conversation instead of getting "You already sent a request" from the server.
function ExistingRequest({ request, sentMessage }) {
  const isAccepted = request.status === 'accepted'

  return (
    <section id="request-form" className="scroll-mt-24 rounded-xl border border-neutral-200 bg-white p-5 text-center">
      <p className="font-semibold">{sentMessage || (isAccepted ? t('The owner accepted your request') : t('You already sent a request'))}</p>
      <p className="mt-1 text-sm text-neutral-600">
        {isAccepted ? t('Open the conversation to see the owner\'s phone number.') : t('It is waiting for the owner\'s answer.')}
      </p>
      <Link to={`/student/requests/${request._id}`} className={[
        'mt-3',                  // Space outside, top: 0.75rem
        'inline-flex',           // Icon and text in one row
        'items-center',          // Center them vertically
        'gap-2',                 // Space between icon and text: 0.5rem
        'rounded-lg',            // Rounded corners
        'bg-black',              // Black background
        'px-4',                  // Space inside, left and right: 1rem
        'py-2.5',                // Space inside, top and bottom: 0.625rem
        'text-sm',               // Small text
        'font-semibold',         // Semi-bold text
        'text-white',            // White text
        'hover:bg-neutral-800',  // On hover: dark gray background
      ].join(' ')}>
        <MessageSquare size={16} aria-hidden="true" />
       {t('Open the conversation')}
      </Link>
    </section>
  )
}

export default ExistingRequest
