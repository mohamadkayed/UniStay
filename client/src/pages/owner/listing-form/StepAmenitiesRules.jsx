import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import Button from '../../../components/ui/Button'
import CheckboxGroup from '../../../components/ui/CheckboxGroup'
import Input from '../../../components/ui/Input'
import { AMENITIES, LISTING_LIMITS } from '../../../utils/constants'
import { t } from '../../../utils/i18n'

// Step 5: what the place has, and the house rules as a list the owner builds item by item
function StepAmenitiesRules({ form, updateForm }) {
  const [newRule, setNewRule] = useState('')
  const [ruleError, setRuleError] = useState('')

  const handleAddRule = () => {
    const rule = newRule.trim()
    if (rule.length < 2) return setRuleError(t('Write the rule first'))
    if (form.rules.length >= LISTING_LIMITS.RULES_MAX) return setRuleError(t('You can add up to {0} rules', [LISTING_LIMITS.RULES_MAX]))
    if (form.rules.includes(rule)) return setRuleError(t('This rule is already in the list'))
    updateForm({ rules: [...form.rules, rule] })
    setNewRule('')
    setRuleError('')
  }

  // Enter adds the rule instead of doing nothing
  const handleRuleKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      handleAddRule()
    }
  }

  return (
    <div className="space-y-6">
      <CheckboxGroup label={t('Amenities')} options={AMENITIES} selected={form.amenities} onChange={(amenities) => updateForm({ amenities })} />

      <div className="space-y-3">
        <p className="text-sm font-medium">{t('House rules')}</p>
        <div className="flex items-start gap-2">
          <div className="flex-1">
            <Input id="newRule" label={t('New rule')} placeholder={t('e.g. Quiet hours after 11 PM')} maxLength={LISTING_LIMITS.RULE_MAX_LENGTH}
              value={newRule} onChange={(event) => setNewRule(event.target.value)} onKeyDown={handleRuleKeyDown} error={ruleError} />
          </div>
          <Button variant="secondary" onClick={handleAddRule} className="mt-7"><Plus size={16} aria-hidden="true" />{t('Add')}</Button>
        </div>

        {form.rules.length === 0 ? (
          <p className="text-sm text-neutral-500">{t('No rules yet.')}</p>
        ) : (
          <ul className="divide-y divide-neutral-100 rounded-lg border border-neutral-200">
            {form.rules.map((rule) => (
              <li key={rule} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                <span className="min-w-0 break-words">{rule}</span>
                <button type="button" onClick={() => updateForm({ rules: form.rules.filter((item) => item !== rule) })}
                  aria-label={t('Remove rule: {0}', [rule])} className="shrink-0 rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-black">
                  <X size={16} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default StepAmenitiesRules
