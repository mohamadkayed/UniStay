import { CalendarDays, GraduationCap } from 'lucide-react'
import { formatShortDate } from '../../../utils/formatDate'
import { t } from '../../../utils/i18n'

// The owner's line under the listing title: who asked, their university and when they want to move in.
// Until the request is accepted the server sends only the student's first name.
function StudentSummary({ student, moveInDate }) {
  return (
    <div className="text-sm text-neutral-600">
      <p className="font-semibold text-black">{student.fullName || t('A student')}</p>
      <p className="flex flex-wrap gap-x-4 gap-y-0.5">
        {student.university && (
          <span className="flex items-center gap-1"><GraduationCap size={14} aria-hidden="true" />{student.university}</span>
        )}
        {moveInDate && (
          <span className="flex items-center gap-1"><CalendarDays size={14} aria-hidden="true" />{t('Move-in {0}', [formatShortDate(moveInDate)])}</span>
        )}
      </p>
    </div>
  )
}

export default StudentSummary
