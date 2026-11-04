import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import dormPlaceholder from '../../assets/images/placeholders/dorm-placeholder.jpg'

const arrowClasses =
  'absolute top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow hover:bg-white sm:hidden'

// Big photo + row of thumbnails. Click a thumbnail to show it big. On phones there are also arrows.
// photos: [{ url }] (listings.photos in the ERD)
function PhotoGallery({ photos, title }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const photoUrls = photos?.length ? photos.map((photo) => photo.url) : [dormPlaceholder]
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
          alt={`${title}, photo ${currentIndex + 1} of ${photoUrls.length}`}
          className="h-64 w-full object-cover sm:h-96 lg:h-[440px]"
        />
        {photoUrls.length > 1 && (
          <>
            <button type="button" onClick={showPrevious} aria-label="Previous photo" className={`${arrowClasses} left-3`}>
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button type="button" onClick={showNext} aria-label="Next photo" className={`${arrowClasses} right-3`}>
              <ChevronRight size={20} aria-hidden="true" />
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-semibold text-white">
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
              aria-label={`Show photo ${index + 1}`}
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
