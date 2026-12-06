import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { LanguageProvider, useLanguage } from '@/context/LanguageContext'

export const PUBLIC_NAV = [
  { to: '/submit', label: 'Submit Complaint' },
  { to: '/track', label: 'Track Case' },
  { to: '/rights', label: 'Legal Rights' },
]

export default function PublicLayout() {
  const location = useLocation()

  const isActive = (to) => location.pathname === to

  return (
    <LanguageProvider>
      <header className="w-full bg-background border-b border-divider">
        <div className="w-full max-w-7xl mx-auto px-xl py-md flex flex-col md:flex-row md:items-center md:justify-between gap-md">
          <div className="flex flex-col gap-xs">
            <span className="font-label text-label-lg tracking-wide uppercase text-on-background">
              ADVOCATES COMPLAINTS COMMISSION
            </span>
            <span className="font-body text-body-sm text-on-background">
              Republic of Kenya • Section 53 Intake
            </span>
          </div>

          <nav aria-label="Primary" className="flex items-center gap-xl">
            {PUBLIC_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isActive
                    ? 'font-label text-label-md text-on-background border-b-2 border-primary pb-xs'
                    : 'font-body text-body-md text-on-background pb-xs hover:underline underline-offset-4'
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-lg">
            <LanguageSwitcher />
            <Link
              to="/officer/dashboard"
              className="bg-surface text-on-surface border border-border rounded-sm px-md py-sm font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-on-background hover:text-on-primary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
            >
              Officer Portal
            </Link>
          </div>
        </div>
      </header>

      <main className="w-full mx-auto px-lg py-2xl flex-1" style={{ maxWidth: '100%' }}>
        <Outlet />
      </main>
    </LanguageProvider>
  )
}

function LanguageSwitcher() {
  const { lang, setLang } = useLanguage()
  return (
    <div
      className="flex items-center gap-xs font-body text-body-md text-on-background"
      role="group"
      aria-label="Language selection"
    >
      <button
        type="button"
        onClick={() => setLang('EN')}
        className={
          lang === 'EN'
            ? 'font-label text-label-md underline underline-offset-4 text-on-background cursor-pointer'
            : 'font-body text-body-md text-on-background hover:underline underline-offset-4 cursor-pointer'
        }
      >
        EN
      </button>
      <span aria-hidden="true">/</span>
      <button
        type="button"
        onClick={() => setLang('SW')}
        className={
          lang === 'SW'
            ? 'font-label text-label-md underline underline-offset-4 text-on-background cursor-pointer'
            : 'font-body text-body-md text-on-background hover:underline underline-offset-4 cursor-pointer'
        }
      >
        SW
      </button>
    </div>
  )
}
