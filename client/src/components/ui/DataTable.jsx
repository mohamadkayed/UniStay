import EmptyState from './EmptyState'
import { t } from '../../utils/i18n'

// A simple table for the admin lists.
// columns: [{ key, label, render }] — render(row) draws the cell; without it the cell shows row[key].
// rows: the list of items (each needs an _id). With no rows, an empty state is shown instead of an empty table.
// On phones the table keeps its width and scrolls sideways inside its box, so the page itself never scrolls sideways.
// onRowClick (optional): a click anywhere on a row calls it with that row. selectedId: the row to highlight.
// (For the keyboard, a page also puts a real <button> in one cell, because a <tr> can't be focused.)
function DataTable({ columns, rows, caption, emptyTitle = t('Nothing here'), emptyMessage, onRowClick, selectedId }) {
  if (rows.length === 0) return <EmptyState title={emptyTitle} message={emptyMessage} />

  return (
    // "relative" keeps the screen-reader-only texts (absolutely positioned) inside this scroll box;
    // without it they escape the box on phones and make the whole page scroll sideways
    <div className="relative overflow-x-auto rounded-xl border border-neutral-200 bg-white">
      <table className="w-full min-w-[600px] text-start text-sm">
        {/* The caption names the table for screen readers; sr-only hides it on screen */}
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold uppercase tracking-wide text-neutral-500">
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col" className="whitespace-nowrap px-4 py-3">{column.label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {rows.map((row) => (
            <tr
              key={row._id}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`${row._id === selectedId ? 'bg-neutral-100' : 'hover:bg-neutral-50'} ${onRowClick ? 'cursor-pointer' : ''}`}
            >
              {columns.map((column) => (
                <td key={column.key} className="px-4 py-3 align-top">
                  {column.render ? column.render(row) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default DataTable
