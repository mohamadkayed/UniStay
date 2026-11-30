import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import { photoUrl } from '../../../utils/photoUrl'
import { t } from '../../../utils/i18n'

// The first column is the same in the header and the body. bg-white hides the cells that scroll under it.
const FIRST_COLUMN_CLASSES = 'sticky start-0 z-10 w-32 bg-white px-3 sm:w-48 sm:px-4'

// overflow-x-auto makes this box scroll sideways on phones, so the page itself never does.
// border-separate is needed because a sticky cell loses its border with the default border-collapse.
function CompareTable({ dorms, rows, onRemove }) {
  return (
    <section className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
      <table className="w-full min-w-[620px] table-fixed border-separate border-spacing-0 text-start text-sm">
        <caption className="sr-only">{t('Side-by-side comparison of the chosen dorms')}</caption>
        <thead>
          <tr>
            <td className={FIRST_COLUMN_CLASSES} />
            {dorms.map((dorm) => (
              <th key={dorm._id} scope="col" className="p-3 align-top">
                <div className="relative">
                  <img src={photoUrl(dorm.photos?.[0]?.url)} alt="" className="h-28 w-full rounded-lg object-cover" />
                  <button type="button" onClick={() => onRemove(dorm._id)} aria-label={t('Remove {0} from comparison', [dorm.title])}
                    className={[
                      'absolute',              // Place it freely inside its parent
                      'end-2',               // Distance from the right: 0.5rem
                      'top-2',                 // Distance from the top: 0.5rem
                      'flex',                  // Flexbox layout
                      'h-9',                   // Height: 2.25rem
                      'w-9',                   // Width: 2.25rem
                      'items-center',          // Center the children vertically
                      'justify-center',        // Center the children horizontally
                      'rounded-full',          // Fully round, like a circle or pill
                      'bg-white',              // White background
                      'hover:bg-neutral-100',  // On hover: light gray background
                    ].join(' ')}>
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
                <Link to={`/dorms/${dorm._id}`} className="mt-2 block rounded font-bold hover:underline">{dorm.title}</Link>
                <p className="font-normal text-neutral-500">{t(dorm.location.city)}</p>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row" className={`${FIRST_COLUMN_CLASSES} border-t border-neutral-200 py-3 font-semibold text-neutral-600`}>{row.label}</th>
              {row.cells.map((cell, index) => (
                <td key={dorms[index]._id} className="border-t border-neutral-200 p-1.5">
                  <div className={`flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 ${cell.isBest ? 'bg-neutral-100 font-bold' : ''}`}>
                    <span>{cell.text}</span>
                    {cell.isBest && <span className="rounded-full bg-black px-2 py-0.5 text-xs font-semibold text-white">{t('Best')}</span>}
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

export default CompareTable
