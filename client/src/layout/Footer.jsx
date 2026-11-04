import { Link } from 'react-router-dom'
import logo from '../assets/logo/unistay-logo-black.svg'

function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <img src={logo} alt="UniStay" className="h-7 w-auto" />
          <p className="mt-2 text-sm text-neutral-500">Smart student housing for Lebanon</p>
        </div>
        <div className="flex gap-4 text-sm text-neutral-600">
          <Link to="/search" className="hover:text-black">Find dorms</Link>
          <Link to="/calculator" className="hover:text-black">Cost calculator</Link>
          <Link to="/register?role=owner" className="hover:text-black">For owners</Link>
        </div>
      </div>
      <p className="border-t border-neutral-100 py-4 text-center text-xs text-neutral-400">
        © {new Date().getFullYear()} UniStay · Lebanon
      </p>
    </footer>
  )
}

export default Footer
