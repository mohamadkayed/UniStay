import { ChevronLeft, ChevronRight } from 'lucide-react'

const buttonClasses =
  'flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40'

// Previous / 1 2 3 / Next. Shows nothing when there is only one page.
function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null

  // [1, 2, ..., totalPages]
  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1)

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1} // nothing before page 1
        className={`${buttonClasses} border-neutral-200 bg-white hover:bg-neutral-100`}
      >
        <ChevronLeft size={16} aria-hidden="true" />
        <span className="ml-1 hidden sm:inline">Previous</span>
        <span className="sr-only sm:hidden">Previous page</span>
      </button>

      {/* One button for each page. The current one is black. */}
      {pageNumbers.map((pageNumber) => {
        const isCurrent = pageNumber === currentPage
        return (
          <button
            key={pageNumber}
            type="button"
            onClick={() => onPageChange(pageNumber)}
            aria-current={isCurrent ? 'page' : undefined}
            aria-label={`Page ${pageNumber}`}
            className={`${buttonClasses} ${
              isCurrent ? 'border-black bg-black text-white' : 'border-neutral-200 bg-white hover:bg-neutral-100'
            }`}
          >
            {pageNumber}
          </button>
        )
      })}

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={`${buttonClasses} border-neutral-200 bg-white hover:bg-neutral-100`}
      >
        <span className="mr-1 hidden sm:inline">Next</span>
        <span className="sr-only sm:hidden">Next page</span>
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </nav>
  )
}

export default Pagination
