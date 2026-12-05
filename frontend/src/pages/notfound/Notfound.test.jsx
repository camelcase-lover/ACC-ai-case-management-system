import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Notfound from '@/pages/notfound/Notfound'

describe('Notfound.jsx', () => {
  it('renders the 404 page with heading and message', () => {
    render(
      <MemoryRouter>
        <Notfound />
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { name: /404 — Page Not Found/i })).toBeInTheDocument()
    expect(screen.getByText(/The page you are looking for does not exist/i)).toBeInTheDocument()
  })

  it('has a Return to Citizen Portal link', () => {
    render(
      <MemoryRouter>
        <Notfound />
      </MemoryRouter>
    )

    expect(screen.getByRole('link', { name: /Return to Citizen Portal/i })).toBeInTheDocument()
  })
})
