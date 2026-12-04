export default function ClassificationResult({ caseItem }) {
  const classification = caseItem.aiClassification

  return (
    <div className="flex flex-col gap-lg">
      <div className="flex flex-col gap-xs">
        <span className="font-label text-label-md text-on-surface">Category</span>
        <span className="font-title text-title-md text-on-surface">
          {classification.primaryCategory} ({Math.round(classification.confidence * 100)}% AI)
        </span>
      </div>

      <div className="flex flex-col gap-xs">
        <span className="font-label text-label-md text-on-surface">Recommended Track</span>
        <span className="font-body text-body-md text-on-surface">{classification.recommendedTrack}</span>
      </div>

      <div className="pt-md border-t border-divider">
        <p className="font-body text-body-sm text-on-surface">
          Recommended: Signed retainer agreement not yet attached.
        </p>
      </div>
    </div>
  )
}
