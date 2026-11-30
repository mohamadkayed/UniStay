import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Loader from '../../components/ui/Loader'
import StarRating from '../../components/ui/StarRating'
import useFetch from '../../hooks/useFetch'
import { getDorm } from '../../services/dormService'
import { createReview } from '../../services/reviewService'
import { REVIEW_CATEGORIES } from '../../utils/constants'
import { getErrorMessage } from '../../utils/getErrorMessage'
import { photoUrl } from '../../utils/photoUrl'
import { t } from '../../utils/i18n'

const MIN_COMMENT_LENGTH = 20
const MAX_COMMENT_LENGTH = 500

// Only the overall rating and the comment are required
function validate(form) {
  const errors = {}
  if (!form.rating) errors.rating = t('Choose an overall rating')
  if (form.comment.trim().length < MIN_COMMENT_LENGTH) errors.comment = t('Write at least {0} characters', [MIN_COMMENT_LENGTH])
  return errors
}

function WriteReview() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: dorm, isLoading, error, errorStatus, refetch } = useFetch(() => getDorm(id), [id])
  // 0 means "no stars chosen yet"
  const [form, setForm] = useState({ rating: 0, cleanliness: 0, value: 0, location: 0, owner: 0, comment: '' })
  const [errors, setErrors] = useState({})
  const [errorMessage, setErrorMessage] = useState('')
  const [isSending, setIsSending] = useState(false)

  // We load the dorm only to show its name and photo above the form
  if (isLoading) return <div className="py-32"><Loader size={36} label={t('Loading dorm')} /></div>

  if (errorStatus === 404 || errorStatus === 400) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <EmptyState title={t('Dorm not found')} message={t('This dorm does not exist anymore or was removed by its owner.')}>
          <Link to="/search" className="rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800">{t('Browse dorms')}</Link>
        </EmptyState>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Alert type="error">
          <p>{error}</p>
          <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button>
        </Alert>
      </div>
    )
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')

    const formErrors = validate(form)
    setErrors(formErrors)
    if (Object.keys(formErrors).length > 0) return

    setIsSending(true)
    try {
      // Only overall is required. A skipped category is not sent, because 0 is not a real rating.
      await createReview(id, {
        rating: form.rating,
        cleanliness: form.cleanliness || undefined,
        value: form.value || undefined,
        location: form.location || undefined,
        owner: form.owner || undefined,
        comment: form.comment.trim(),
      })
      // replace: the Back button goes to the page before the form, not to the form again
      navigate(`/dorms/${id}`, { replace: true })
    } catch (requestError) {
      // The server explains the reason: no accepted request, or already reviewed
      setErrorMessage(getErrorMessage(requestError, t('Could not post your review. Please try again.')))
      setIsSending(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="space-y-6 rounded-xl border border-neutral-200 bg-white p-5 sm:p-8">
        <div className="flex items-center gap-4 rounded-lg bg-neutral-50 p-3">
          <img src={photoUrl(dorm.photos?.[0]?.url)} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />
          <div className="min-w-0">
            <p className="font-bold">{dorm.title}</p>
            <p className="text-sm text-neutral-500">{dorm.location.address}, {t(dorm.location.city)}</p>
            <p className="text-sm text-neutral-500">{t('Owner: {0}', [dorm.owner.fullName])}</p>
          </div>
        </div>

        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{t('How was your stay?')}</h1>
          <p className="mt-2 text-neutral-600">{t('Your honest review helps other students choose with confidence.')}</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          <StarRating label={t('Overall rating (required)')} name="rating" size={32} value={form.rating}
            onChange={(rating) => setForm({ ...form, rating })} error={errors.rating} />

          <div className="grid gap-5 border-t border-neutral-200 pt-5 sm:grid-cols-2">
            {REVIEW_CATEGORIES.map((category) => (
              <StarRating key={category.value} label={category.label} name={category.value} size={24} value={form[category.value]}
                onChange={(stars) => setForm({ ...form, [category.value]: stars })} />
            ))}
          </div>

          <div>
            <label htmlFor="comment" className="mb-1.5 block text-sm font-medium">{t('Your review')}</label>
            <textarea id="comment" rows={5} maxLength={MAX_COMMENT_LENGTH} value={form.comment} aria-invalid={errors.comment ? 'true' : 'false'}
              placeholder={t('Mention the costs, the noise and how the owner responded.')}
              onChange={(event) => setForm({ ...form, comment: event.target.value })}
              className={`w-full rounded-lg border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black ${errors.comment ? 'border-red-500' : 'border-neutral-300'}`} />
            <div className="mt-1 flex justify-between gap-3">
              <p className="text-sm text-red-600">{errors.comment}</p>
              <p className="shrink-0 text-xs text-neutral-500">{form.comment.length} / {MAX_COMMENT_LENGTH}</p>
            </div>
          </div>

          {errorMessage && <Alert type="error">{errorMessage}</Alert>}

          <div className="flex flex-wrap justify-end gap-2 border-t border-neutral-200 pt-5">
            <Link to={`/dorms/${id}`} className="rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-semibold hover:bg-neutral-100">{t('Cancel')}</Link>
            <Button type="submit" isLoading={isSending}>{isSending ? t('Posting...') : t('Submit review')}</Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default WriteReview
