import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import dormPlaceholder from '../../assets/images/placeholders/dorm-placeholder.jpg'
import { photoUrl } from '../../utils/photoUrl'
import { t } from '../../utils/i18n'

const arrowClasses =
  'absolute top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow hover:bg-white sm:hidden'

// Big photo + row of thumbnails. Click a thumbnail to show it big. On phones there are also arrows.
// photos: [{ url }] (listings.photos in the ERD)
function PhotoGallery({ photos, title }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const photoUrls = photos?.length ? photos.map((photo) => photoUrl(photo.url)) : [dormPlaceholder]
  const lastIndex = photoUrls.length - 1

  // Arrows go round: after the last photo comes the first one again.
  // We use the "previous value" form of setState so fast double taps both count.
  const showPrevious = () => setCurrentIndex((index) => (index === 0 ? lastIndex : index - 1))
  const showNext = () => setCurrentIndex((index) => (index === lastIndex ? 0 : index + 1))

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-xl bg-neutral-100">
        <img
          src={photoUrls[currentIndex]}
          alt={t('{0}, photo {1} of {2}', [title, currentIndex + 1, photoUrls.length])}
          className="h-64 w-full object-cover sm:h-96 lg:h-[440px]"
        />
        {photoUrls.length > 1 && (
          <>
            <button type="button" onClick={showPrevious} aria-label={t('Previous photo')} className={`${arrowClasses} start-3`}>
              <ChevronLeft size={20} aria-hidden="true" className="rtl:-scale-x-100" />
            </button>
            <button type="button" onClick={showNext} aria-label={t('Next photo')} className={`${arrowClasses} end-3`}>
              <ChevronRight size={20} aria-hidden="true" className="rtl:-scale-x-100" />
            </button>
            <span className={[
              'absolute',       // Place it freely inside its parent
              'bottom-3',       // Distance from the bottom: 0.75rem
              'end-3',        // Distance from the right: 0.75rem
              'rounded-full',   // Fully round, like a circle or pill
              'bg-black/70',    // Black, 70% visible background
              'px-2.5',         // Space inside, left and right: 0.625rem
              'py-1',           // Space inside, top and bottom: 0.25rem
              'text-xs',        // Extra small text
              'font-semibold',  // Semi-bold text
              'text-white',     // White text
            ].join(' ')}>
              {currentIndex + 1} / {photoUrls.length}
            </span>
          </>
        )}
      </div>

      {photoUrls.length > 1 && (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
          {photoUrls.map((url, index) => (
            <button
              key={url}
              type="button"
              onClick={() => setCurrentIndex(index)}
              aria-label={t('Show photo {0}', [index + 1])}
              aria-current={index === currentIndex}
              className={`overflow-hidden rounded-lg ring-2 ring-offset-2 ${
                index === currentIndex ? 'ring-black' : 'ring-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img src={url} alt="" className="h-16 w-full object-cover sm:h-20" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default PhotoGallery
