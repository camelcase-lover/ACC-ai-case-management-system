import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'

const OFFICER_NAV = [
  { to: '/officer/dashboard', label: 'Dashboard' },
  { to: '/officer/complaints', label: 'Complaints Queue' },
  { to: '/officer/cases', label: 'Active Cases' },
  { to: '/officer/tasks', label: 'Tasks' },
]

export default function OfficerLayout() {
  const location = useLocation()

  return (
    <>
      <header className="w-full bg-background border-b border-divider">
        <div className="w-full max-w-7xl mx-auto px-md py-md md:px-xl flex flex-col lg:flex-row lg:items-center lg:justify-between gap-md">
          <div className="flex flex-col gap-xs">
            <span className="font-label text-label-lg tracking-wide uppercase text-on-background">
              ACC OFFICER WORKSPACE
            </span>
            <span className="font-body text-body-sm text-on-background">
              Advocates Complaints Commission
            </span>
          </div>

          <nav aria-label="Primary" className="flex flex-wrap items-center gap-x-lg gap-y-sm lg:gap-xl">
            {OFFICER_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isActive
                    ? 'font-label text-label-md text-on-background border-b-2 border-primary pb-xs min-h-[44px] inline-flex items-center'
                    : 'font-body text-body-md text-on-background pb-xs hover:underline underline-offset-4 cursor-pointer min-h-[44px] inline-flex items-center'
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-lg flex-wrap">
            <span className="font-body text-body-sm text-on-background">
              Grace Wanjiku (Senior State Counsel)
            </span>
            <Link
              to="/submit"
              className="font-label text-label-md text-on-background underline underline-offset-4 hover:text-primary min-h-[44px] inline-flex items-center"
            >
              Citizen Portal
            </Link>
          </div>
        </div>
      </header>

      <main className="w-full mx-auto px-md py-xl md:px-lg md:py-2xl flex-1" style={{ maxWidth: '100%' }}>
        <Outlet />
      </main>
    </>
  )
}
