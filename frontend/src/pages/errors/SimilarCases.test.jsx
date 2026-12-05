import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import SimilarCases from '@/pages/errors/SimilarCases'
import { MOCK_CASES } from '@/utils/constant'

describe('SimilarCases.jsx', () => {
  it('renders similar cases with case ID, title, and outcome', () => {
    const caseItem = MOCK_CASES[0]
    render(<SimilarCases cases={caseItem.similarCases} />)

    caseItem.similarCases.forEach((sc) => {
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
