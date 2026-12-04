import { Link } from 'react-router-dom'

export default function Notfound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <h1 className="font-display text-display-lg text-on-background">404 — Page Not Found</h1>
      <p className="font-body text-body-md text-on-background mt-sm">
        The page you are looking for does not exist.
      </p>
      <Link
        to="/submit"
        className="mt-lg bg-primary text-on-primary border border-primary rounded-sm px-lg py-md font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-background hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
      >
        Return to Citizen Portal
      </Link>
    </div>
  )
}
