import FileUploader from '@/components/form/FileUploader'

export default function StepEvidence({ files, onRemove, onAdd, strings }) {
  return (
    <main className="flex-1 px-md py-md flex flex-col gap-lg">
      <div className="flex flex-col gap-xs">
        <h1 className="font-headline text-headline-md text-on-background">
          {strings.evidence}
        </h1>
        <p className="font-body text-body-md text-muted">
          Attach receipts, letters, or M-Pesa statements to support your claim.
        </p>
      </div>
      <FileUploader files={files} onRemove={onRemove} onAdd={onAdd} />
    </main>
  )
}
