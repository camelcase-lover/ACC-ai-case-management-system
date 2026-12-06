import { useLanguage } from '@/context/LanguageContext'

const MenuIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
  </svg>
)

export default function MobileHeader({ onMenuOpen }) {
  const { lang, setLang } = useLanguage()
  const active = lang === 'EN'

  return (
    <header className="sticky top-0 z-30 h-[56px] bg-background border-b border-divider px-md flex items-center justify-between gap-sm">
      <div className="min-w-0 flex-1 flex flex-col justify-center">
        <span className="font-label text-label-md uppercase tracking-wide text-on-background truncate">ACC KENYA</span>
        <span className="font-body text-body-sm text-muted truncate">Advocates Complaints Commission</span>
      </div>
      <div className="flex items-center gap-sm shrink-0">
        <div
          role="group"
          aria-label="Language selection"
          className="h-[44px] inline-flex items-stretch border border-border rounded-sm bg-surface overflow-hidden"
        >
          <button
            type="button"
            aria-pressed={active}
            onClick={() => setLang('EN')}
            className={`min-w-[40px] min-h-[44px] px-sm font-label text-label-md inline-flex items-center justify-center cursor-pointer ${
              active ? 'bg-primary text-on-primary' : 'bg-surface text-on-surface hover:bg-background'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            aria-pressed={!active}
            onClick={() => setLang('SW')}
            className={`min-w-[40px] min-h-[44px] px-sm font-body text-body-md inline-flex items-center justify-center cursor-pointer ${
              active ? 'bg-surface text-on-surface hover:bg-background' : 'bg-primary text-on-primary'
            }`}
          >
            SW
          </button>
        </div>
        <button
          type="button"
          aria-label="Open menu"
          onClick={onMenuOpen}
          className="min-w-[44px] min-h-[44px] bg-surface text-on-surface border border-border rounded-sm inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-background focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
        >
          <MenuIcon />
        </button>
      </div>
    </header>
  )
}
