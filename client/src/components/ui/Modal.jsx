import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

// Uses the browser's <dialog>: it keeps keyboard focus inside, closes with Esc and gives focus back when closed.
function Modal({ isOpen, title, onClose, children }) {
  // showModal() and close() must be called on the real element, so we need a ref to it
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (isOpen && !dialog.open) dialog.showModal()
    if (!isOpen && dialog.open) dialog.close()
  }, [isOpen])

  // A click on the dark background lands on the <dialog> itself; a click on the content lands on its children
  const handleDialogClick = (event) => {
    if (event.target === event.currentTarget) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onClose={onClose}
      onClick={handleDialogClick}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl bg-white p-0 text-neutral-900 shadow-xl backdrop:bg-black/50"
    >
      {isOpen && (
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <h2 className="text-lg font-bold">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Close" className="-m-1 rounded-lg p-1 text-neutral-500 hover:bg-neutral-100 hover:text-black">
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <div className="mt-4">{children}</div>
        </div>
      )}
    </dialog>
  )
}

export default Modal
