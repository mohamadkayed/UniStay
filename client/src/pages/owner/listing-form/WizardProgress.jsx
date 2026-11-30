import { t } from '../../../utils/i18n'
// "Step 2 of 6 · Location" and a bar that fills as the owner moves forward
function WizardProgress({ steps, stepIndex }) {
  const percent = Math.round(((stepIndex + 1) / steps.length) * 100)

  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <p className="font-semibold">{t('Step {0} of {1} · {2}', [stepIndex + 1, steps.length, steps[stepIndex].title])}</p>
        <p className="text-neutral-500">{percent}%</p>
      </div>
      {/* role="progressbar" tells screen readers how far along the form is */}
      <div
        role="progressbar"
        aria-label={t('Form progress')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="mt-2 h-2 overflow-hidden rounded-full bg-neutral-200"
      >
        <div className="h-full rounded-full bg-black transition-all" style={{ width: `${percent}%` }} />
      </div>
      {/* The step names, only on wider screens where they fit */}
      <ol className="mt-3 hidden grid-cols-6 gap-2 text-xs sm:grid">
        {steps.map((step, index) => (
          <li key={step.title} className={index <= stepIndex ? 'font-semibold text-black' : 'text-neutral-500'}>{step.title}</li>
        ))}
      </ol>
    </div>
  )
}

export default WizardProgress
