export default function AISummary({ caseItem }) {
  const overview = caseItem.aiSummary?.overview || 'No summary available.'
  const timeline = caseItem.aiSummary?.timeline || []

  return (
    <div className="flex flex-col gap-lg">
      <p className="font-body text-body-md text-on-surface leading-relaxed">{overview}</p>

      <ol className="flex flex-col border-t border-divider pt-lg gap-lg">
        {timeline.map((entry, idx) => (
          <li key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-sm items-baseline pb-md border-b border-divider">
            <span className="sm:col-span-3 font-mono text-mono-sm tabular-nums text-on-surface">{entry.date}</span>
            <span className="sm:col-span-9 font-body text-body-md text-on-surface">{entry.event}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
