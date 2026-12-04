export default function SimilarCases({ cases }) {
  return (
    <div className="flex flex-col gap-md">
      {cases.map((c) => (
        <div key={c.caseId} className="flex flex-col gap-xs pb-md border-b border-divider">
          <span className="font-mono text-mono-sm text-primary">{c.caseId} • {Math.round(c.similarity * 100)}% Match</span>
          <span className="font-title text-title-md text-on-surface">{c.title}</span>
          <p className="font-body text-body-sm text-on-surface">{c.outcome}</p>
        </div>
      ))}
    </div>
  )
}
