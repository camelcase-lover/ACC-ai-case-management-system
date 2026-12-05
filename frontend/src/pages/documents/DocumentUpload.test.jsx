import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import DocumentUpload from '@/pages/documents/DocumentUpload'

beforeEach(() => {
  vi.clearAllMocks()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('DocumentUpload.jsx', () => {
  it('renders upload dropzone', () => {
    render(<DocumentUpload />)

    expect(screen.getByText(/Upload supporting PDFs/i)).toBeInTheDocument()
  })

  it('accepts valid PDF files and displays them', () => {
    const onUpload = vi.fn()
    render(<DocumentUpload onUpload={onUpload} />)

    const input = document.querySelector('input[type="file"]')
    const file = new File(['content'], 'receipt.pdf', { type: 'application/pdf' })

    Object.defineProperty(input, 'files', { value: [file], configurable: true })
    fireEvent.change(input)

    expect(screen.getByText('receipt.pdf')).toBeInTheDocument()
    expect(onUpload).toHaveBeenCalledWith(file)
  })

  it('rejects unsupported file types and shows error', () => {
    render(<DocumentUpload />)

    const input = document.querySelector('input[type="file"]')
    const file = new File(['content'], 'test.exe', { type: 'application/x-executable' })

    Object.defineProperty(input, 'files', { value: [file], configurable: true })
    fireEvent.change(input)

    expect(screen.getByText(/Unsupported file type/)).toBeInTheDocument()
  })

  it('rejects files exceeding size limit', () => {
    render(<DocumentUpload maxSizeMB={1} />)

    const input = document.querySelector('input[type="file"]')
    const bigFile = new File(['x'.repeat(2 * 1024 * 1024)], 'big.pdf', { type: 'application/pdf' })

    Object.defineProperty(input, 'files', { value: [bigFile], configurable: true })
    fireEvent.change(input)

    expect(screen.getByText(/exceeds 1 MB limit/)).toBeInTheDocument()
  })

  it('removes a file from the list', () => {
    const onUpload = vi.fn()
    render(<DocumentUpload onUpload={onUpload} />)

    const input = document.querySelector('input[type="file"]')
    const file = new File(['content'], 'receipt.pdf', { type: 'application/pdf' })

    Object.defineProperty(input, 'files', { value: [file], configurable: true })
    fireEvent.change(input)

    expect(screen.getByText('receipt.pdf')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Remove/i }))

    expect(screen.queryByText('receipt.pdf')).toBeNull()
  })
})
