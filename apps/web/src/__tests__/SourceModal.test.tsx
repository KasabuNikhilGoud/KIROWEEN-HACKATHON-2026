import { render, screen, fireEvent } from '@testing-library/react'
import { SourceModal } from '@/components/SourceModal'

const mockItem = {
  item_id: '123',
  content: 'Test message content here',
  sender: 'Alice',
  item_timestamp: '2024-03-15T14:30:00',
  source_id: 'source-1',
}

describe('SourceModal', () => {
  it('renders item content', () => {
    render(<SourceModal item={mockItem} onClose={() => {}} />)
    expect(screen.getByText('Test message content here')).toBeTruthy()
    expect(screen.getByText('Alice')).toBeTruthy()
  })

  it('calls onClose when close button clicked', () => {
    const onClose = jest.fn()
    render(<SourceModal item={mockItem} onClose={onClose} />)
    fireEvent.click(screen.getByText('×'))
    expect(onClose).toHaveBeenCalled()
  })
})
