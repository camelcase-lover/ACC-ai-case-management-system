export default function LoadingButton({
  loading = false,
  loadingLabel = 'Loading…',
  disabled = false,
  children,
  className = '',
  ...buttonProps
}) {
  return (
    <button
      {...buttonProps}
      type={buttonProps.type || 'button'}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`${className} ${disabled || loading ? 'opacity-50 cursor-not-allowed' : ''}`.trim()}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="mr-sm inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent align-middle"
        />
      )}
      {loading ? loadingLabel : children}
    </button>
  )
}
