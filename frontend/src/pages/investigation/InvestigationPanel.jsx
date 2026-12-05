// src/pages/investigation/InvestigationPanel.jsx
// Investigation panel showing money-trail ledger and transaction review.
// Plain JavaScript (no TypeScript).

export default function InvestigationPanel({ transactions = [], onReview }) {
  const verifiedTotal = transactions
    .filter((t) => t.reviewStatus === 'confirmed')
    .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0)

  return (
    <div className="flex flex-col gap-lg">
      <div className="flex flex-col gap-xs">
        <span className="font-label text-label-md text-on-surface">Verified Total</span>
        <span className="font-mono text-mono-md tabular-nums text-on-surface">
          KES {verifiedTotal.toLocaleString()}
        </span>
      </div>

      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-divider">
            <th scope="col" className="py-md font-label text-label-md uppercase tracking-wide text-on-surface">
              DATE
            </th>
            <th scope="col" className="py-md font-label text-label-md uppercase tracking-wide text-on-surface">
              AMOUNT
            </th>
            <th scope="col" className="py-md font-label text-label-md uppercase tracking-wide text-on-surface">
              PAYER / PAYEE
            </th>
            <th scope="col" className="py-md font-label text-label-md uppercase tracking-wide text-on-surface text-right">
              REVIEW
            </th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => (
            <tr key={tx.id} className="border-b border-divider">
              <td className="py-lg font-mono text-mono-sm text-on-surface">
                {tx.transactionDate || '—'}
              </td>
              <td className="py-lg font-mono text-mono-sm tabular-nums text-on-surface text-right">
                KES {tx.amount}
              </td>
              <td className="py-lg font-body text-body-sm text-on-surface">
                {tx.payer || '—'} / {tx.payee || '—'}
              </td>
              <td className="py-lg text-right">
                <span
                  className={`inline-block font-mono text-mono-sm px-sm py-xs rounded-sm ${
                    tx.reviewStatus === 'confirmed'
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface text-on-surface border border-border'
                  }`}
                >
                  {tx.reviewStatus.toUpperCase()}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {transactions.length === 0 && (
        <div className="bg-surface rounded-sm p-lg">
          <p className="font-body text-body-md text-on-surface">No transactions extracted yet.</p>
        </div>
      )}
    </div>
  )
}
