import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import InvestigationPanel from '@/pages/investigation/InvestigationPanel'

describe('InvestigationPanel.jsx', () => {
  const transactions = [
    {
      id: 't-1',
      transactionDate: '2026-07-14',
      amount: '300000',
      currency: 'KES',
      payer: 'Purchaser',
      payee: 'Otieno & Associates',
      reviewStatus: 'confirmed',
    },
    {
      id: 't-2',
      transactionDate: '2026-07-15',
      amount: '200000',
      currency: 'KES',
      payer: 'Purchaser',
      payee: 'Otieno & Associates',
      reviewStatus: 'pending',
    },
  ]

  it('renders transaction ledger with dates and amounts', () => {
    render(<InvestigationPanel transactions={transactions} />)

    expect(screen.getByText('2026-07-14')).toBeInTheDocument()
    expect(screen.getByText('2026-07-15')).toBeInTheDocument()
    expect(screen.getByText('KES 300000')).toBeInTheDocument()
    expect(screen.getByText('KES 200000')).toBeInTheDocument()
  })

  it('shows verified total of confirmed transactions only', () => {
    render(<InvestigationPanel transactions={transactions} />)

    // Only t-1 (300000) is confirmed
    expect(screen.getByText(/Verified Total/i)).toBeInTheDocument()
    expect(screen.getByText('KES 300,000')).toBeInTheDocument()
  })

  it('shows review status for each transaction', () => {
    render(<InvestigationPanel transactions={transactions} />)

    expect(screen.getByText('CONFIRMED')).toBeInTheDocument()
    expect(screen.getByText('PENDING')).toBeInTheDocument()
  })

  it('shows empty state when no transactions', () => {
    render(<InvestigationPanel transactions={[]} />)

    expect(screen.getByText(/No transactions extracted yet/)).toBeInTheDocument()
  })
})
