import { render, screen } from '@testing-library/react'
import { Navigation } from '@/components/Navigation'

// Mock next/navigation
jest.mock('next/navigation', () => ({
  usePathname: () => '/',
}))

// Mock next/link
jest.mock('next/link', () => {
  return function MockLink({ href, children }: { href: string; children: React.ReactNode }) {
    return <a href={href}>{children}</a>
  }
})

// Mock the API
jest.mock('@/lib/api', () => ({
  getSuggestions: jest.fn().mockResolvedValue({ total: 2, suggestions: [] }),
}))

describe('Navigation', () => {
  it('renders navigation links', () => {
    render(<Navigation />)
    expect(screen.getByText('Recall OS')).toBeTruthy()
    expect(screen.getByText('Home')).toBeTruthy()
    expect(screen.getByText('Search')).toBeTruthy()
    expect(screen.getByText('Ask Recall')).toBeTruthy()
    expect(screen.getByText('Suggestions')).toBeTruthy()
  })
})
