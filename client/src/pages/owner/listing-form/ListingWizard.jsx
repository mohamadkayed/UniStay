import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Alert from '../../../components/ui/Alert'
import { createListing, updateListing } from '../../../services/ownerService'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { EMPTY_FORM, toBody, toForm, validateStep } from './listingFormData'
import StepAmenitiesRules from './StepAmenitiesRules'
import StepBasics from './StepBasics'
import StepExtraCosts from './StepExtraCosts'
import StepLocation from './StepLocation'
import StepPhotos from './StepPhotos'
import StepRoomPricing from './StepRoomPricing'
import WizardNav from './WizardNav'
import WizardProgress from './WizardProgress'
import { t } from '../../../utils/i18n'

const STEPS = [
  { title: t('Basics'), Component: StepBasics },
  { title: t('Location'), Component: StepLocation },
  { title: t('Room & pricing'), Component: StepRoomPricing },
  { title: t('Extra costs'), Component: StepExtraCosts },
  { title: t('Amenities & rules'), Component: StepAmenitiesRules },
  { title: t('Photos'), Component: StepPhotos },
]

// listing is null for a new listing. The first save creates the draft; every save after that updates it.
function ListingWizard({ listing, universities }) {
  const navigate = useNavigate()
  // ?step=6 opens that step directly (the preview's checklist links here). Anything else starts at step 1.
  const [searchParams] = useSearchParams()
  const stepInLink = Number(searchParams.get('step'))
  const [form, setForm] = useState(listing ? toForm(listing) : EMPTY_FORM)
  const [listingId, setListingId] = useState(listing?._id || null)
  const [status, setStatus] = useState(listing?.status || 'draft')
  const [photos, setPhotos] = useState(listing?.photos || [])
  // What the server has now, as text. If the form gives the same body, there is nothing to save.
  const [savedBodyText, setSavedBodyText] = useState(listing ? JSON.stringify(toBody(toForm(listing))) : '')
  const [stepIndex, setStepIndex] = useState(stepInLink >= 1 && stepInLink <= STEPS.length ? stepInLink - 1 : 0)
  const [errors, setErrors] = useState({})
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState(null) // { type: 'success' or 'error', text }
  const [notice, setNotice] = useState('')

  const updateForm = (changes) => setForm({ ...form, ...changes })
  const handleChange = (event) => updateForm({ [event.target.name]: event.target.value })

  // Saves the form if it changed. Resolves to the listing id, or null if saving failed.
  const save = async () => {
    const body = toBody(form)
    const bodyText = JSON.stringify(body)
    if (listingId && bodyText === savedBodyText) return listingId

    setIsSaving(true)
    try {
      const saved = listingId ? await updateListing(listingId, body) : await createListing(body)
      if (!listingId) {
        setListingId(saved._id)
        // Puts the edit address in the browser bar without reloading the page, so a refresh opens this draft
        window.history.replaceState(null, '', `/owner/listings/${saved._id}/edit`)
      }
      setSavedBodyText(bodyText)
      setStatus(saved.status)
      setPhotos(saved.photos)
      if (saved.notice) setNotice(saved.notice) // e.g. "your listing was live, so it goes back to review"
      return saved._id
    } catch (error) {
      setErrors(error.response?.data?.errors || {})
      setMessage({ type: 'error', text: getErrorMessage(error, t('Could not save the listing. Please try again.')) })
      return null
    } finally {
      setIsSaving(false)
    }
  }

  // "Save draft" checks what is filled on every step (not that everything is filled), then saves
  const handleSaveDraft = async () => {
    setMessage(null)
    const stepErrors = STEPS.map((step, index) => validateStep(index, form, true))
    const firstWrongStep = stepErrors.findIndex((item) => Object.keys(item).length > 0)
    if (firstWrongStep !== -1) {
      setErrors(stepErrors[firstWrongStep])
      setStepIndex(firstWrongStep)
      setMessage({ type: 'error', text: t('Please fix the highlighted fields first.') })
      return
    }
    setErrors({})
    if (await save()) setMessage({ type: 'success', text: status === 'draft' ? t('Draft saved. You can finish it later from "My listings".') : t('Your changes were saved.') })
  }

  // "Next" needs this step to be complete. It also saves, so nothing is lost if the owner leaves.
  const handleNext = async () => {
    setMessage(null)
    const stepErrors = validateStep(stepIndex, form, false)
    setErrors(stepErrors)
    if (Object.keys(stepErrors).length > 0) return

    const savedId = await save()
    if (!savedId) return
    if (stepIndex === STEPS.length - 1) navigate(`/owner/listings/${savedId}/preview`)
    else setStepIndex(stepIndex + 1)
  }

  const handleBack = () => {
    setMessage(null)
    setErrors({})
    setStepIndex(stepIndex - 1)
  }

  const { Component } = STEPS[stepIndex]

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{listing ? t('Edit listing') : t('Add a new listing')}</h1>
        <p className="mt-2 text-neutral-600">{t('Fill in each step. You can save a draft at any time and finish later.')}</p>
      </div>

      <WizardProgress steps={STEPS} stepIndex={stepIndex} />

      {status === 'approved' && !notice && <Alert type="info">{t('This listing is live. Saving changes sends it back to admin review before students see them.')}</Alert>}
      {notice && <Alert type="info">{notice}</Alert>}
      {message && <Alert type={message.type}>{message.text}</Alert>}

      <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
        <h2 className="mb-5 text-xl font-bold">{STEPS[stepIndex].title}</h2>
        <Component
          form={form}
          errors={errors}
          onChange={handleChange}
          updateForm={updateForm}
          universities={universities}
          listingId={listingId}
          photos={photos}
          onPhotosChange={setPhotos}
          onNotice={setNotice}
        />
      </section>

      <WizardNav
        isFirst={stepIndex === 0}
        isLast={stepIndex === STEPS.length - 1}
        isSaving={isSaving}
        onBack={handleBack}
        onNext={handleNext}
        onSaveDraft={handleSaveDraft}
      />
    </div>
  )
}

export default ListingWizard
