import { Link } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'

// Shown instead of the form once the report is sent
function ReportSent({ targetName, backPath }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <div className="flex flex-col items-center rounded-xl border border-neutral-200 bg-white p-8 text-center">
        <CheckCircle2 size={40} aria-hidden="true" />
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight">Thanks, our admin team will review it</h1>
        <p className="mt-2 text-neutral-600">Your report about {targetName} was sent, and it stays private.</p>
        <Link to={backPath} className="mt-5 rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800">Back</Link>
      </div>
    </div>
  )
}

export default ReportSent
