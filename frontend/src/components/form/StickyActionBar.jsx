import LoadingButton from '@/components/form/LoadingButton'

export default function StickyActionBar({
  primaryLabel,
  primaryLoadingLabel,
  loading = false,
  onPrimary,
  primaryDisabled,
  backLabel,
  onBack,
  showBack,
}) {
  return (
    <footer className="sticky bottom-0 z-20 bg-background border-t border-divider px-md pt-sm pb-[calc(100vh*0.01)] flex flex-col gap-xs">
      <LoadingButton
        loading={loading}
        loadingLabel={primaryLoadingLabel || primaryLabel}
        disabled={primaryDisabled}
        onClick={onPrimary}
        className={`w-fit self-end min-h-[52px] bg-primary text-on-primary border border-primary rounded-sm px-lg py-md font-label text-label-lg inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-on-background hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background cursor-pointer ${
          primaryDisabled ? 'opacity-50 cursor-not-allowed' : ''
        }`}
      >
        {primaryLabel}
      </LoadingButton>
      {showBack && (
        <div className="flex justify-start min-h-[44px]">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] bg-transparent text-on-background px-xs py-sm font-label text-label-lg inline-flex items-center justify-center underline underline-offset-4 transition-colors duration-state-change ease-state-change hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary rounded-sm cursor-pointer"
          >
            {backLabel}
          </button>
        </div>
      )}
    </footer>
  )
}
