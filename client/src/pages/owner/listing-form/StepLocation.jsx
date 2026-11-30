import { useState } from 'react'
import { LocateFixed } from 'lucide-react'
import GoogleMap from '../../../components/common/GoogleMap'
import Button from '../../../components/ui/Button'
import Input from '../../../components/ui/Input'
import Select from '../../../components/ui/Select'
import { CITIES } from '../../../utils/constants'
import { getDistanceKm } from '../../../utils/distance'
import { t } from '../../../utils/i18n'

const COORDINATE_DECIMALS = 6 // about 10 cm: more than enough for a building
const BEIRUT = { lat: 33.8938, lng: 35.5018 } // where the map starts when nothing is chosen yet

const hasPosition = (form) => form.lat.trim() !== '' && form.lng.trim() !== '' && !Number.isNaN(Number(form.lat)) && !Number.isNaN(Number(form.lng))

// Step 2: where the place is. The map position is used for "X km from campus" (straight line, no routing API).
function StepLocation({ form, errors, onChange, updateForm, universities }) {
  const [isLocating, setIsLocating] = useState(false)
  const [locationError, setLocationError] = useState('')
  const university = universities.find((item) => item._id === form.university)
  const position = hasPosition(form) ? { lat: Number(form.lat), lng: Number(form.lng) } : null

  // A click or a drag on the map fills the two fields (rounded like "Use my current location")
  const handlePick = (picked) => updateForm({ lat: picked.lat.toFixed(COORDINATE_DECIMALS), lng: picked.lng.toFixed(COORDINATE_DECIMALS) })

  // The browser asks the owner for permission first. It works only on https or localhost.
  const handleUseMyLocation = () => {
    setLocationError('')
    if (!navigator.geolocation) {
      setLocationError(t('Your browser cannot share your location. Please type the position instead.'))
      return
    }
    setIsLocating(true)
    navigator.geolocation.getCurrentPosition(
      (result) => {
        updateForm({ lat: result.coords.latitude.toFixed(COORDINATE_DECIMALS), lng: result.coords.longitude.toFixed(COORDINATE_DECIMALS) })
        setIsLocating(false)
      },
      () => {
        setLocationError(t('Could not get your location. Allow location access, or type the position instead.'))
        setIsLocating(false)
      },
    )
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Select id="city" name="city" label={t('City')} options={CITIES.map((city) => ({ value: city, label: t(city) }))}
          value={form.city} onChange={onChange} error={errors.city} />
        <Input id="address" name="address" label={t('Address')} placeholder={t('Street, building, floor')}
          value={form.address} onChange={onChange} error={errors.address} />
        <Select id="university" name="university" label={t('Nearest university')} className="sm:col-span-2"
          options={universities.map((item) => ({ value: item._id, label: `${item.name} (${t(item.city)})` }))}
          value={form.university} onChange={onChange} error={errors.university} />
      </div>

      <fieldset className="space-y-4 rounded-lg border border-neutral-200 p-4">
        <legend className="px-1 text-sm font-semibold">{t('Map position')}</legend>
        <p className="text-sm text-neutral-600">{t('Click the building on the map or drag the black pin. You can also stand at the building and use your location.')}</p>
        <GoogleMap label={t('Map to choose the dorm\'s position')} className="h-80" onPick={handlePick} zoom={position ? 17 : 13}
          center={university ? { lat: university.lat, lng: university.lng } : BEIRUT}
          markers={[
            ...(position ? [{ position, title: t('Your dorm'), type: 'dorm' }] : []),
            ...(university ? [{ position: { lat: university.lat, lng: university.lng }, title: university.name, type: 'campus' }] : []),
          ]} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input id="lat" name="lat" label={t('Latitude')} inputMode="decimal" placeholder="33.8938" value={form.lat} onChange={onChange} error={errors.lat} />
          <Input id="lng" name="lng" label={t('Longitude')} inputMode="decimal" placeholder="35.5018" value={form.lng} onChange={onChange} error={errors.lng} />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="secondary" onClick={handleUseMyLocation} isLoading={isLocating}>
            {!isLocating && <LocateFixed size={16} aria-hidden="true" />}{t('Use my current location')}
          </Button>
        </div>
        {locationError && <p className="text-sm text-red-600">{locationError}</p>}
        {position && university && (
          <p className="rounded-lg bg-neutral-50 p-3 text-sm">
           {t('About')} <span className="font-bold">{t('{0} km', [getDistanceKm(university, position)])}</span> {t('from {0} in a straight line.', [university.name])}
          </p>
        )}
      </fieldset>
    </div>
  )
}

export default StepLocation
