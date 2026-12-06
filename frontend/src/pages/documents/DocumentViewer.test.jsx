import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import DocumentViewer from '@/pages/documents/DocumentViewer'

const mockCaseItem = {
  id: 'ACC-2026-0419',
  documents: [
    {
      id: 'DOC-101',
      name: 'Sale_Agreement_KJD_44812.pdf',
      size: '1.8 MB',
      ocrExcerpt: 'CLAUSE 4: Completion balance of KES 1,450,000 shall be deposited...',
    },
    {
      id: 'DOC-102',
      name: 'KCB_RTGS_Confirmation_Slip.jpg',
      size: '640 KB',
      ocrExcerpt: 'KCB BANK KENYA | RTGS REF: FT2619588412',
    },
  ],
}

describe('DocumentViewer.jsx', () => {
  it('renders document list with names and sizes', () => {
    render(<DocumentViewer documents={mockCaseItem.documents} />)

    mockCaseItem.documents.forEach((doc) => {
      expect(screen.getByText(doc.name)).toBeInTheDocument()
      expect(screen.getByText(doc.size)).toBeInTheDocument()
    })
  })

  it('shows OCR VERIFIED status tag for each document', () => {
    render(<DocumentViewer documents={mockCaseItem.documents} />)

    expect(screen.getAllByText(/OCR VERIFIED/)).toHaveLength(mockCaseItem.documents.length)
  })

  it('displays the OCR excerpt of the first document', () => {
    render(<DocumentViewer documents={mockCaseItem.documents} />)

    expect(screen.getByText(mockCaseItem.documents[0].ocrExcerpt)).toBeInTheDocument()
  })

  it('handles empty documents list gracefully', () => {
    render(<DocumentViewer documents={[]} />)

    expect(screen.queryByText(/OCR VERIFIED/)).toBeNull()
  })
})
