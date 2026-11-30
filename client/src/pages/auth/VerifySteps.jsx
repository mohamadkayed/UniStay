import { Fragment } from 'react'
import { Check } from 'lucide-react'
import { t } from '../../utils/i18n'

const steps = [t('Account created'), t('Verify email'), t('Log in')]

// currentStep is 1, 2 or 3. Steps before it show a check mark.
function VerifySteps({ currentStep }) {
  return (
    <ol className="flex w-full items-start">
      {steps.map((step, index) => {
        const stepNumber = index + 1
        const isDone = stepNumber < currentStep
        const isCurrent = stepNumber === currentStep

        return (
          <Fragment key={step}>
            {index > 0 && (
              <li aria-hidden="true" className={`mt-4 h-0.5 flex-[0.6] ${isDone || isCurrent ? 'bg-black' : 'bg-neutral-200'}`} />
            )}
            <li className="flex flex-1 flex-col items-center gap-2" aria-current={isCurrent ? 'step' : undefined}>
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold ${
                  isDone ? 'bg-black text-white' : isCurrent ? 'bg-neutral-200 ring-4 ring-neutral-100' : 'border-2 border-neutral-200 text-neutral-500'
                }`}
              >
                {isDone ? <Check size={16} strokeWidth={3} aria-label={t('Done')} /> : stepNumber}
              </span>
              <span className={`text-xs font-medium sm:text-sm ${isDone || isCurrent ? 'text-black' : 'text-neutral-500'}`}>
                {step}
              </span>
            </li>
          </Fragment>
        )
      })}
    </ol>
  )
}

export default VerifySteps
