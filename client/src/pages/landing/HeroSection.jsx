import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Check } from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import useFetch from '../../hooks/useFetch'
import { getUniversities } from '../../services/universityService'
import heroImage from '../../assets/images/storyboard/hero-living-room.jpg'

const trustPoints = ['Verified listings', 'Transparent costs', 'Student reviews']

function HeroSection() {
  const navigate = useNavigate()
  const [university, setUniversity] = useState('')
  const [maxRent, setMaxRent] = useState('')
  const [rentError, setRentError] = useState('')
  const { data: universities } = useFetch(getUniversities, [])

  const handleSubmit = (event) => {
    event.preventDefault()

    if (maxRent !== '' && Number(maxRent) <= 0) {
      setRentError('Rent must be more than 0')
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
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 sm:pt-20 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <span className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-sm font-medium text-neutral-600">
          <span className="h-2 w-2 rounded-full bg-neutral-300" />
          Smart student housing for Lebanon
        </span>
  
        <h1 className="mt-6 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
          Find your place.
          <br />
          <span className="text-neutral-500">Feel at home.</span>
        </h1>
  
        <p className="mt-5 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg">
          Verified student homes near your university, with every monthly cost shown upfront. No surprises.
        </p>
  
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-8 grid max-w-3xl gap-4 rounded-xl border border-neutral-200 bg-white p-4 shadow-sm sm:grid-cols-[1.4fr_1fr_auto] sm:items-start"
        >
          <Select
            id="university"
            label="University"
            placeholder="Any university"
            options={(universities || []).map((item) => ({ value: item._id, label: item.name }))}
            value={university}
            onChange={(event) => setUniversity(event.target.value)}
          />
          <Input
            id="maxRent"
            label="Max rent ($ / month)"
            type="number"
            min="1"
            placeholder="e.g. 500"
            value={maxRent}
            onChange={(event) => setMaxRent(event.target.value)}
            error={rentError}
          />
          <Button type="submit" className="sm:mt-7">
            <Search size={18} aria-hidden="true" />
            Search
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
          alt="Bright furnished student living room"
          className="h-64 w-full rounded-xl object-cover sm:h-96 lg:h-[520px]"
        />
      </div>
    </section>
  )
}

export default HeroSection
