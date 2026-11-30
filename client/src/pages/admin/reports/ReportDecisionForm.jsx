import { useState } from 'react'
import { Check, X } from 'lucide-react'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import Textarea from '../../../components/ui/Textarea'
import { resolveReport } from '../../../services/adminService'
import { REPORT_ACTIONS } from '../../../utils/constants'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { t } from '../../../utils/i18n'

const NOTE_MIN = 5 // the same limits as the server (admin.rules.js)
const NOTE_MAX = 500

// The admin's decision. Resolve runs the chosen action; Dismiss means "no problem found" (never an action).
// onDone(result): result is the server's answer { status, action, reportsClosed }.
function ReportDecisionForm({ report, onDone }) {
  // Only the actions that fit what was reported. A deleted target can't be changed any more.
  const actions = report.target.isDeleted ? REPORT_ACTIONS.slice(0, 1) : REPORT_ACTIONS.filter((item) => item.targets.includes(report.targetType))
  const [action, setAction] = useState('none')
  const [note, setNote] = useState('')
  const [noteError, setNoteError] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [sending, setSending] = useState('') // 'resolved', 'dismissed' or '': which button shows the spinner
  // Warn, hide and suspend send the note to the person, so it is required
  const isNoteRequired = action !== 'none'

  const sendDecision = async (status) => {
    setErrorMessage('')
    const chosenAction = status === 'dismissed' ? 'none' : action
    if (chosenAction !== 'none' && note.trim().length < NOTE_MIN) {
      setNoteError(t('Write what they will read (at least {0} characters)', [NOTE_MIN]))
      return
    }
    setNoteError('')
    setSending(status)
    try {
      onDone(await resolveReport(report._id, { status, action: chosenAction, note: note.trim() }))
    } catch (error) {
      setErrorMessage(getErrorMessage(error, t('Could not save the decision. Please try again.')))
      setSending('')
    }
  }

  return (
    <section className="space-y-4 rounded-xl border-2 border-black bg-white p-5">
      <h2 className="font-bold">{t('Your decision')}</h2>
      {errorMessage && <Alert type="error">{errorMessage}</Alert>}
      {report.openOtherReports > 0 && (
        <Alert type="info">
          {report.openOtherReports === 1
            ? t('1 other open report on this {0} will get the same decision.', [t(report.targetType === 'listing' ? 'dorm' : report.targetType)])
            : t('{0} other open reports on this {1} will get the same decision.', [report.openOtherReports, t(report.targetType === 'listing' ? 'dorm' : report.targetType)])}
        </Alert>
      )}

      <fieldset>
        <legend className="mb-2 text-sm font-medium">{t('Action')}</legend>
        <div className="space-y-2">
          {actions.map((item) => (
            <label key={item.value} className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm ${action === item.value ? 'border-black bg-neutral-50' : 'border-neutral-200'}`}>
              <input type="radio" name="reportAction" value={item.value} checked={action === item.value}
                onChange={() => { setAction(item.value); setNoteError('') }} className="mt-0.5 h-4 w-4 accent-black" />
              <span>
                <span className="block font-semibold">{item.label}</span>
                <span className="text-neutral-600">{item.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <Textarea id="reportNote" label={isNoteRequired ? t('Note (they will read it)') : t('Note (optional, only admins see it)')} rows={3}
        maxLength={NOTE_MAX} value={note} onChange={(event) => setNote(event.target.value)} error={noteError}
        hint={isNoteRequired ? t('Say clearly what was wrong.') : t('Why you closed it, for the activity log.')} />

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={() => sendDecision('dismissed')} isLoading={sending === 'dismissed'} disabled={Boolean(sending)}>
          {sending !== 'dismissed' && <X size={16} aria-hidden="true" />}{t('Dismiss')}
        </Button>
        <Button onClick={() => sendDecision('resolved')} isLoading={sending === 'resolved'} disabled={Boolean(sending)}>
          {sending !== 'resolved' && <Check size={16} aria-hidden="true" />}{t('Resolve')}
        </Button>
      </div>
      <p className="text-xs text-neutral-500">{t('Dismiss = no problem found (no action runs). The reporters are told the report was reviewed.')}</p>
    </section>
  )
}

export default ReportDecisionForm
