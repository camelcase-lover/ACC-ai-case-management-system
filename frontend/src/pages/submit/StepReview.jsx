export default function StepReview({ formData, files, errors, onEdit, onToggleDeclaration, declarationChecked, strings }) {
  return (
    <main className="flex-1 px-md py-md flex flex-col gap-md">
      <div className="flex flex-col gap-xs">
        <h1 className="font-headline text-headline-md text-on-background">
          {strings.review}
        </h1>
        <p className="font-body text-body-md text-muted">
          Check all details before submitting to the Commission.
        </p>
      </div>
      <article className="bg-surface text-on-surface border border-border rounded-sm p-md flex flex-col gap-sm">
        <header className="flex items-center justify-between gap-sm border-b border-divider pb-xs">
          <h2 className="font-title text-title-md text-on-surface">01. Complainant</h2>
          <button type="button" onClick={() => onEdit('complainant')} className="min-h-[44px] px-xs font-label text-label-md text-primary underline underline-offset-4 cursor-pointer">
            {strings.edit}
          </button>
        </header>
        <dl className="grid grid-cols-1 gap-sm">
          <div className="flex flex-col gap-xs">
            <dt className="font-label text-label-sm uppercase text-muted">Full Name</dt>
            <dd className="font-body text-body-md text-on-surface">{formData.fullName || '—'}</dd>
          </div>
          <div className="flex flex-col gap-xs">
            <dt className="font-label text-label-sm uppercase text-muted">County</dt>
            <dd className="font-body text-body-md text-on-surface">{formData.county || '—'}</dd>
          </div>
          <div className="flex flex-col gap-xs">
            <dt className="font-label text-label-sm uppercase text-muted">Phone &amp; Email</dt>
            <dd className="font-body text-body-md text-on-surface">{formData.phone || '—'} • {formData.email || '—'}</dd>
          </div>
        </dl>
      </article>
      <article className="bg-surface text-on-surface border border-border rounded-sm p-md flex flex-col gap-sm">
        <header className="flex items-center justify-between gap-sm border-b border-divider pb-xs">
          <h2 className="font-title text-title-md text-on-surface">02. Advocate &amp; Incident</h2>
          <button type="button" onClick={() => onEdit('advocate')} className="min-h-[44px] px-xs font-label text-label-md text-primary underline underline-offset-4 cursor-pointer">
            {strings.edit}
          </button>
        </header>
        <dl className="grid grid-cols-1 gap-sm">
          <div className="flex flex-col gap-xs">
            <dt className="font-label text-label-sm uppercase text-muted">Advocate &amp; Firm</dt>
            <dd className="font-body text-body-md text-on-surface">{formData.advocateName || '—'} — {formData.lawFirm || '—'}</dd>
          </div>
          <div className="flex flex-col gap-xs">
            <dt className="font-label text-label-sm uppercase text-muted">LSK Practising Number</dt>
            <dd className="font-mono text-mono-md text-on-surface">{formData.lskNumber || '—'}</dd>
          </div>
          <div className="flex flex-col gap-xs">
            <dt className="font-label text-label-sm uppercase text-muted">Dispute Category</dt>
            <dd className="font-body text-body-md text-on-surface">{formData.disputeCategory ? formData.disputeCategory.replaceAll('_', ' ') : '—'}</dd>
          </div>
          <div className="flex flex-col gap-xs">
            <dt className="font-label text-label-sm uppercase text-muted">Disputed Amount (KES)</dt>
            <dd className="font-mono text-mono-md text-on-surface">{formData.claimedAmount || '—'}</dd>
          </div>
          <div className="flex flex-col gap-xs">
            <dt className="font-label text-label-sm uppercase text-muted">Date of Incident</dt>
            <dd className="font-body text-body-md text-on-surface">{formData.incidentDate || '—'}</dd>
          </div>
          <div className="flex flex-col gap-xs">
            <dt className="font-label text-label-sm uppercase text-muted">Summary</dt>
            <dd className="font-body text-body-md text-on-surface text-pretty">{formData.description || '—'}</dd>
          </div>
        </dl>
      </article>
      <article className="bg-surface text-on-surface border border-border rounded-sm p-md flex flex-col gap-sm">
        <header className="flex items-center justify-between gap-sm border-b border-divider pb-xs">
          <h2 className="font-title text-title-md text-on-surface">03. Evidence</h2>
          <button type="button" onClick={() => onEdit('evidence')} className="min-h-[44px] px-xs font-label text-label-md text-primary underline underline-offset-4 cursor-pointer">
            {strings.edit}
          </button>
        </header>
        <ul className="flex flex-col gap-xs">
          {files.length === 0 ? (
            <li className="font-body text-body-sm text-muted">No files attached.</li>
          ) : (
            files.map((file) => (
              <li key={file.id} className="flex items-center justify-between gap-sm">
                <span className="font-body text-body-md text-on-surface truncate">{file.name}</span>
                <span className="font-mono text-mono-sm text-muted tabular-nums shrink-0">{file.size}</span>
              </li>
            ))
          )}
        </ul>
      </article>
      <label className="bg-surface border border-border rounded-sm p-md flex items-center gap-md min-h-[44px] cursor-pointer">
        <input
          type="checkbox"
          checked={declarationChecked}
          onChange={onToggleDeclaration}
          className="w-6 h-6 rounded-sm border border-border text-primary focus:ring-2 focus:ring-primary shrink-0 cursor-pointer"
        />
        <span className="font-body text-body-md text-on-surface text-pretty">
          {strings.declaration}
        </span>
      </label>
      {errors?.declaration && <p role="alert" className="font-body text-body-sm text-error">{errors.declaration}</p>}
    </main>
  )
}
