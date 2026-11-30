import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Check } from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import useFetch from '../../hooks/useFetch'
import { getUniversities } from '../../services/universityService'
import heroImage from '../../assets/images/hero-living-room.jpg'
import { t } from '../../utils/i18n'

const trustPoints = [t('Verified listings'), t('Transparent costs'), t('Student reviews')]

function HeroSection() {
  const navigate = useNavigate()
  const [university, setUniversity] = useState('')
  const [maxRent, setMaxRent] = useState('')
  const [rentError, setRentError] = useState('')
  const { data: universities } = useFetch(getUniversities, [])

  const handleSubmit = (event) => {
    event.preventDefault()

    if (maxRent !== '' && Number(maxRent) <= 0) {
      setRentError(t('Rent must be more than 0'))
      return
    }
    setRentError('')

    // Only put the filled fields in the URL
    const params = new URLSearchParams()
    if (university) params.set('university', university)
    if (maxRent) params.set('maxRent', maxRent)
    navigate(`/search?${params.toString()}`)
  }

  return (
    <section className={[
      'mx-auto',                   // Center it horizontally
      'grid',                      // Grid layout
      'max-w-6xl',                 // Never wider than 72rem
      'items-center',              // Center the children vertically
      'gap-10',                    // Space between the children: 2.5rem
      'px-4',                      // Space inside, left and right: 1rem
      'pb-16',                     // Space inside, bottom: 4rem
      'pt-12',                     // Space inside, top: 3rem
      'sm:px-6',                   // From 640px wide: space inside, left and right: 1.5rem
      'sm:pt-20',                  // From 640px wide: space inside, top: 5rem
      'lg:grid-cols-[1.2fr_1fr]',  // Two columns, the first a little wider
    ].join(' ')}>
      <div>
        <span className={[
          'inline-flex',         // Flexbox, but sized to its content
          'items-center',        // Center the children vertically
          'gap-2',               // Space between the children: 0.5rem
          'rounded-full',        // Fully round, like a circle or pill
          'border',              // 1px border on all sides
          'border-neutral-200',  // Very light gray border
          'bg-white',            // White background
          'px-4',                // Space inside, left and right: 1rem
          'py-1.5',              // Space inside, top and bottom: 0.375rem
          'text-sm',             // Small text
          'font-medium',         // Medium-weight text
          'text-neutral-600',    // Medium-dark gray text
        ].join(' ')}>
          <span className="h-2 w-2 rounded-full bg-neutral-300" />
         {t('Smart student housing for Lebanon')}
        </span>
  
        <h1 className="mt-6 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
         {t('Find your place.')}
          <br />
          <span className="text-neutral-500">{t('Feel at home.')}</span>
        </h1>
  
        <p className="mt-5 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg">
         {t('Verified student homes near your university, with every monthly cost shown upfront. No surprises.')}
        </p>
  
        <form
          onSubmit={handleSubmit}
          noValidate
          className={[
            'mt-8',                           // Space outside, top: 2rem
            'grid',                           // Grid layout
            'max-w-3xl',                      // Never wider than 48rem
            'gap-4',                          // Space between the children: 1rem
            'rounded-xl',                     // Larger rounded corners
            'border',                         // 1px border on all sides
            'border-neutral-200',             // Very light gray border
            'bg-white',                       // White background
            'p-4',                            // Space inside, all sides: 1rem
            'shadow-sm',                      // Small shadow
            'sm:grid-cols-[1.4fr_1fr_auto]',  // Three columns: wide, medium, content-sized
            'sm:items-start',                 // From 640px wide: align the children to the top
          ].join(' ')}
        >
          <Select
            id="university"
            label={t('University')}
            placeholder={t('Any university')}
            options={(universities || []).map((item) => ({ value: item._id, label: item.name }))}
            value={university}
            onChange={(event) => setUniversity(event.target.value)}
          />
          <Input
            id="maxRent"
            label={t('Max rent ($ / month)')}
            type="number"
            min="1"
            placeholder={t('e.g. 500')}
            value={maxRent}
            onChange={(event) => setMaxRent(event.target.value)}
            error={rentError}
          />
          <Button type="submit" className="sm:mt-7">
            <Search size={18} aria-hidden="true" />
           {t('Search')}
          </Button>
        </form>
  
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-neutral-600">
          {trustPoints.map((point) => (
            <li key={point} className="flex items-center gap-2">
              <Check size={16} aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-neutral-200 bg-white p-3">
        <img
          src={heroImage}
          alt={t('Bright furnished student living room')}
          className="h-64 w-full rounded-xl object-cover sm:h-96 lg:h-[520px]"
        />
      </div>
    </section>
  )
}

export default HeroSection
