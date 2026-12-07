import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import SimilarCases from '@/pages/errors/SimilarCases'

const mockCaseItem = {
  id: 'ACC-2026-0419',
  similarCases: [
    {
      caseId: 'ACC-2024-0892',
      title: 'Njoroge v. Muriuki & Co. Advocates',
      similarity: 0.91,
      category: 'Withholding Client Funds',
      outcome: 'Referred to Disciplinary Tribunal under Sec. 60',
    },
    {
      caseId: 'ACC-2025-0144',
      title: 'Achieng v. Baraka Legal Chambers',
      similarity: 0.84,
      category: 'Failure to Account',
      outcome: 'Settled via IHADR consent order',
    },
  ],
}

describe('SimilarCases.jsx', () => {
  it('renders similar cases with case ID, title, and outcome', () => {
    render(<SimilarCases cases={mockCaseItem.similarCases} />)

    mockCaseItem.similarCases.forEach((sc) => {
      expect(screen.getByText(new RegExp(sc.caseId))).toBeInTheDocument()
      expect(screen.getByText(sc.title)).toBeInTheDocument()
      expect(screen.getByText(sc.outcome)).toBeInTheDocument()
      expect(screen.getByText(new RegExp(`${Math.round(sc.similarity * 100)}% Match`))).toBeInTheDocument()
    })
  })

  it('handles empty cases list gracefully', () => {
    render(<SimilarCases cases={[]} />)

    expect(screen.queryByText(/% Match/)).toBeNull()
  })
})
