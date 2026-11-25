import { ArrowLeft, ArrowRight, Save } from 'lucide-react'
import Button from '../../../components/ui/Button'

// Back / Save draft / Next. All three are disabled while saving, so nothing is sent twice.
function WizardNav({ isFirst, isLast, isSaving, onBack, onNext, onSaveDraft }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Button variant="ghost" onClick={onBack} disabled={isFirst || isSaving} className={isFirst ? 'invisible' : ''}>
        <ArrowLeft size={16} aria-hidden="true" />Back
      </Button>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={onSaveDraft} disabled={isSaving}>
          <Save size={16} aria-hidden="true" />Save draft
        </Button>
        <Button onClick={onNext} isLoading={isSaving}>
          {isLast ? 'Finish & preview' : 'Next'}
          {!isSaving && <ArrowRight size={16} aria-hidden="true" />}
        </Button>
      </div>
    </div>
  )
}

export default WizardNav
