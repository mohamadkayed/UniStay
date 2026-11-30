import { ArrowLeft, ArrowRight, Save } from 'lucide-react'
import Button from '../../../components/ui/Button'
import { t } from '../../../utils/i18n'

// Back / Save draft / Next. All three are disabled while saving, so nothing is sent twice.
function WizardNav({ isFirst, isLast, isSaving, onBack, onNext, onSaveDraft }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Button variant="ghost" onClick={onBack} disabled={isFirst || isSaving} className={isFirst ? 'invisible' : ''}>
        <ArrowLeft size={16} aria-hidden="true" className="rtl:-scale-x-100" />{t('Back')}
      </Button>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={onSaveDraft} disabled={isSaving}>
          <Save size={16} aria-hidden="true" />{t('Save draft')}
        </Button>
        <Button onClick={onNext} isLoading={isSaving}>
          {isLast ? t('Finish & preview') : t('Next')}
          {!isSaving && <ArrowRight size={16} aria-hidden="true" className="rtl:-scale-x-100" />}
        </Button>
      </div>
    </div>
  )
}

export default WizardNav
