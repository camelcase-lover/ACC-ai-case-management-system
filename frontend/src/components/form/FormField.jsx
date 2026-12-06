const ErrorIcon = () => (
  <svg className="h-4 w-4 shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
  </svg>
)

export default function FormField({
  id,
  label,
  hint,
  error,
  children,
  type = 'text',
  inputMode,
  placeholder,
  value,
  onChange,
  rows,
  name,
  className = '',
}) {
  return (
    <label className={`flex flex-col gap-xs w-full ${className}`}>
      <span className="font-label text-label-lg text-on-background">{label}</span>
      {children ? (
        type === 'select' ? (
          <>
            <select
              id={id}
              name={name}
              value={value || ''}
              onChange={onChange}
              aria-invalid={!!error}
              aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
              className={`w-full min-h-[48px] bg-surface text-on-surface border border-border rounded-sm px-md py-sm font-body text-body-lg placeholder:text-muted focus:outline-none ${
                error
                  ? 'border-error focus:border-error focus:ring-1 focus:ring-error'
                  : 'border-border focus:border-primary focus:ring-1 focus:ring-primary'
              }`}
            >
              {children}
            </select>
            {hint && <span id={`${id}-hint`} className="font-body text-body-sm text-muted">{hint}</span>}
            {error && <span id={`${id}-error`} role="alert" className="font-body text-body-sm text-error">{error}</span>}
          </>
        ) : (
          children
        )
      ) : (
        <>
          {type === 'textarea' ? (
            <textarea
              id={id}
              name={name}
              rows={rows}
              value={value || ''}
              onChange={onChange}
              placeholder={placeholder}
              aria-invalid={!!error}
              aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
              className={`w-full min-h-[48px] bg-surface text-on-surface border border-border rounded-sm p-md font-body text-body-lg placeholder:text-muted focus:outline-none ${
                error
                  ? 'border-error focus:border-error focus:ring-1 focus:ring-error'
                  : 'border-border focus:border-primary focus:ring-1 focus:ring-primary'
              }`}
            />
          ) : (
            <input
              id={id}
              name={name}
              type={type}
              inputMode={inputMode}
              value={value || ''}
              onChange={onChange}
              placeholder={placeholder}
              aria-invalid={!!error}
              aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
              className={`w-full min-h-[48px] bg-surface text-on-surface border border-border rounded-sm px-md py-sm font-body text-body-lg placeholder:text-muted focus:outline-none ${
                error
                  ? 'border-error focus:border-error focus:ring-1 focus:ring-error'
                  : 'border-border focus:border-primary focus:ring-1 focus:ring-primary'
              }`}
            />
          )}
          {hint && (
            <span id={`${id}-hint`} className="font-body text-body-sm text-muted">
              {hint}
            </span>
          )}
          {error && (
            <span id={`${id}-error`} role="alert" className="inline-flex items-center gap-xs font-body text-body-sm text-error">
              <ErrorIcon />
              <span>{error}</span>
            </span>
          )}
        </>
      )}
    </label>
  )
}
