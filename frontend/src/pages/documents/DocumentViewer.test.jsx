import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import DocumentViewer from '@/pages/documents/DocumentViewer'
import { MOCK_CASES } from '@/utils/constant'

describe('DocumentViewer.jsx', () => {
  it('renders document list with names and sizes', () => {
    const caseItem = MOCK_CASES[0]
    render(<DocumentViewer documents={caseItem.documents} />)

    caseItem.documents.forEach((doc) => {
      expect(screen.getByText(doc.name)).toBeInTheDocument()
      expect(screen.getByText(doc.size)).toBeInTheDocument()
    })
  })

  it('shows OCR VERIFIED status tag for each document', () => {
    const caseItem = MOCK_CASES[0]
    render(<DocumentViewer documents={caseItem.documents} />)

    expect(screen.getAllByText(/OCR VERIFIED/)).toHaveLength(caseItem.documents.length)
  })

  it('displays the OCR excerpt of the first document', () => {
    const caseItem = MOCK_CASES[0]
    render(<DocumentViewer documents={caseItem.documents} />)

    expect(screen.getByText(caseItem.documents[0].ocrExcerpt)).toBeInTheDocument()
  })

  it('handles empty documents list gracefully', () => {
    render(<DocumentViewer documents={[]} />)

    expect(screen.queryByText(/OCR VERIFIED/)).toBeNull()
  })
})
