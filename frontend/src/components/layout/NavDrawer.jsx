import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'

const CloseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
  </svg>
)

const NAV_LINKS = [
  { to: '/submit', label: 'submitComplaint' },
  { to: '/track', label: 'trackCase' },
  { to: '/rights', label: 'legalRights' },
]

export default function NavDrawer({ open, onClose, strings }) {
  const drawerRef = useRef(null)
  const location = useLocation()

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    drawerRef.current?.focus()
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKey)
    }
  }, [open, onClose])

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose()
  }

  if (!open) return null

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-on-background/50"
        onClick={handleBackdropClick}
      />
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-right-title"
        className="fixed inset-y-0 right-0 z-50 w-[312px] max-w-[85vw] h-full max-h-screen overflow-y-auto bg-surface text-on-surface border-l border-border flex flex-col justify-between"
        tabIndex={-1}
      >
        <div>
          <header className="h-[56px] px-md border-b border-divider flex items-center justify-between">
            <h2 id="drawer-right-title" className="font-title text-title-md text-on-surface">{strings.menu}</h2>
            <button
              type="button"
              aria-label="Close menu"
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] bg-surface text-on-surface border border-border rounded-sm inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-background focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
            >
              <CloseIcon />
            </button>
          </header>
          <nav aria-label="Primary" className="flex flex-col py-sm">
            {NAV_LINKS.map((item) => {
              const isActive = location.pathname === item.to || item.to === '/' && location.pathname === '/'
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  className={`min-h-[56px] px-md flex items-center justify-between border-l-4 font-label text-label-lg transition-colors duration-state-change ease-state-change ${
                    isActive
                      ? 'border-primary bg-background text-on-background'
                      : 'border-transparent text-on-surface hover:bg-background'
                  }`}
                >
                  <span>{strings[item.label]}</span>
                </Link>
              )
            })}
          </nav>
        </div>
        <footer className="p-md border-t border-divider">
          <Link
            to="/officer/dashboard"
            className="w-full min-h-[44px] bg-surface text-on-surface border border-border rounded-sm px-md py-sm font-label text-label-lg inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-primary hover:text-on-primary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            {strings.officerPortal}
          </Link>
        </footer>
      </div>
    </>
  )
}
