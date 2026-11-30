import { useEffect, useRef } from 'react'
import useAuth from '../../../hooks/useAuth'
import { timeAgo } from '../../../utils/timeAgo'
import { t } from '../../../utils/i18n'

// Simple bubbles: my messages on the right, the other person's on the left (works for students and owners)
function ThreadMessages({ messages }) {
  const { user } = useAuth()
  // Scrolling must be done on the real element, so we need a ref to it
  const boxRef = useRef(null)

  // Runs when the conversation opens and each time the number of messages changes
  useEffect(() => {
    boxRef.current.scrollTop = boxRef.current.scrollHeight
  }, [messages.length])

  return (
    <div ref={boxRef} className="h-[50vh] space-y-4 overflow-y-auto bg-neutral-50 p-4 lg:h-[420px]">
      {messages.map((message) => {
        const isMine = message.sender._id === user._id
        return (
          <div key={`${message.createdAt}-${message.text}`} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
            <p className={`max-w-[85%] break-words rounded-xl px-4 py-2.5 text-sm sm:max-w-[70%] ${isMine ? 'bg-black text-white' : 'border border-neutral-200 bg-white'}`}>
              {message.text}
            </p>
            <p className="mt-1 text-xs text-neutral-500">{isMine ? t('You') : message.sender.fullName} · {timeAgo(message.createdAt)}</p>
          </div>
        )
      })}
    </div>
  )
}

export default ThreadMessages
