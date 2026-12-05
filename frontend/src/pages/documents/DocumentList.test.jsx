import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import DocumentList from '@/pages/documents/DocumentList'

describe('DocumentList.jsx', () => {
  const documents = [
    {
      id: 'd-1',
      originalFilename: 'receipt.pdf',
      sizeBytes: 1024,
      processingStatus: 'completed',
      ocrExcerpt: 'KES 1,450,000.00',
    },
    {
      id: 'd-2',
      originalFilename: 'agreement.pdf',
      sizeBytes: 2048,
      processingStatus: 'pending',
    },
  ]

  it('renders document list with names and sizes', () => {
    render(<DocumentList documents={documents} />)

    expect(screen.getByText('receipt.pdf')).toBeInTheDocument()
    expect(screen.getByText('agreement.pdf')).toBeInTheDocument()
    expect(screen.getByText('1 KB')).toBeInTheDocument()
    expect(screen.getByText('2 KB')).toBeInTheDocument()
  })

  it('shows processing status for each document', () => {
    render(<DocumentList documents={documents} />)

    expect(screen.getByText('COMPLETED')).toBeInTheDocument()
    expect(screen.getByText('PENDING')).toBeInTheDocument()
  })

  it('shows OCR excerpt for completed documents', () => {
    render(<DocumentList documents={documents} />)

    expect(screen.getByText('KES 1,450,000.00')).toBeInTheDocument()
  })

  it('shows empty state when no documents', () => {
    render(<DocumentList documents={[]} />)

    expect(screen.getByText(/No documents uploaded/)).toBeInTheDocument()
  })
})
