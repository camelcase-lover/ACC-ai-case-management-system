const LABEL_OVERRIDES = {
  ai_analysis: 'Review results',
  case_reference: 'Complaint reference',
  complaint_id: 'Complaint ID',
  documents_uploaded: 'Documents received',
  is_complete: 'Information complete',
  message: 'Message',
  missing_information: 'Information review',
  missing_recommended_information: 'Recommended information',
  missing_required_information: 'Information still needed',
  status: 'Submission status',
  success: 'Submission accepted',
}

function formatLabel(key) {
  if (LABEL_OVERRIDES[key]) return LABEL_OVERRIDES[key]
  return String(key)
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function EmptyValue({ message = 'No information was provided.' }) {
  return <p className="font-body text-body-sm text-on-background/70">{message}</p>
}

function Value({ value }) {
  if (value === null || value === undefined || value === '') return <EmptyValue />
  if (typeof value === 'boolean') return <p className="font-body text-body-md text-on-background">{value ? 'Yes' : 'No'}</p>
  if (typeof value !== 'object') return <p className="whitespace-pre-wrap font-body text-body-md text-on-background">{String(value)}</p>

  if (Array.isArray(value)) {
    if (!value.length) return <EmptyValue message="No items were returned." />
    return (
      <ul className="flex flex-col gap-sm">
        {value.map((item, index) => (
          <li key={`${index}-${typeof item === 'object' ? formatLabel(Object.keys(item || {})[0] || 'item') : String(item)}`} className="border-b border-divider pb-sm last:border-0">
            {typeof item === 'object' && item !== null ? <ObjectValue value={item} /> : <Value value={item} />}
          </li>
        ))}
      </ul>
    )
  }

  return <ObjectValue value={value} />
}

function ObjectValue({ value }) {
  const entries = Object.entries(value).filter(([, item]) => item !== undefined)
  if (!entries.length) return <EmptyValue message="No additional details were returned." />

  return (
    <dl className="flex flex-col gap-md">
      {entries.map(([key, item]) => (
        <div key={key} className="flex flex-col gap-xs">
          <dt className="font-label text-label-sm text-on-background/70">{formatLabel(key)}</dt>
          <dd><Value value={item} /></dd>
        </div>
      ))}
    </dl>
  )
}

export default function ResponseContent({ response }) {
  if (response === null || response === undefined || response === '') {
    return <EmptyValue message="No response details were returned." />
  }
  return <Value value={response} />
}
