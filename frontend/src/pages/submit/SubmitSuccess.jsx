export default function SubmitSuccess({ reference, onCopy, copied, strings }) {
  return (
    <main className="flex-1 px-md py-lg flex flex-col gap-lg">
      <div className="flex flex-col gap-sm">
        <div className="inline-flex items-center gap-sm text-primary">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true" style={{ fontVariationSettings: "'FILL' 1" }} className="text-[28px]">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="font-label text-label-md uppercase tracking-wide">{strings.received}</span>
        </div>
        <h1 className="font-display text-display-lg-mobile text-on-background text-balance">
          {strings.submitted}
        </h1>
        <p className="font-body text-body-md text-muted text-pretty">
          {strings.submittedBody}
        </p>
      </div>
      <article className="bg-surface text-on-surface border border-border rounded-sm p-md flex flex-col gap-md">
        <header className="flex flex-col gap-xs">
          <h2 className="font-label text-label-sm uppercase tracking-wide text-muted">
            {strings.caseReference}
          </h2>
          <p className="font-mono text-mono-lg text-on-surface tabular-nums">{reference}</p>
        </header>
        <footer className="flex justify-end pt-sm border-t border-divider">
          <button
            type="button"
            onClick={onCopy}
            className={`w-auto min-h-[44px] bg-background text-on-background border border-border rounded-sm px-md py-sm font-label text-label-md inline-flex items-center justify-center gap-sm transition-colors duration-state-change ease-state-change hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            <span>{copied ? strings.copied : strings.copyReference}</span>
          </button>
        </footer>
      </article>
      <section aria-label="What happens next" className="bg-surface border border-border rounded-sm p-md flex flex-col gap-md">
        <h2 className="font-title text-title-md text-on-surface">
          {strings.whatHappensNext}
        </h2>
        <ol className="flex flex-col gap-md">
          <li className="flex items-start gap-sm">
            <span className="font-mono text-mono-md text-primary tabular-nums shrink-0">01.</span>
            <span className="font-body text-body-md text-on-surface">{strings.next1}</span>
          </li>
          <li className="flex items-start gap-sm">
            <span className="font-mono text-mono-md text-primary tabular-nums shrink-0">02.</span>
            <span className="font-body text-body-md text-on-surface">{strings.next2}</span>
          </li>
          <li className="flex items-start gap-sm">
            <span className="font-mono text-mono-md text-primary tabular-nums shrink-0">03.</span>
            <span className="font-body text-body-md text-on-surface">{strings.next3}</span>
          </li>
        </ol>
      </section>
    </main>
  )
}
