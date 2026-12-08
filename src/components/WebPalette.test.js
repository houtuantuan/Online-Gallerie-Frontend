import { fireEvent, render, screen, within } from '@testing-library/react'
import WebPalette from './WebPalette'

test('makes the exact painting swatches copyable', async () => {
  const writeText = jest.fn().mockResolvedValue(undefined)
  const originalClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })

  try {
    render(<WebPalette palette={['#111122', '#f5f0e2']} />)
    fireEvent.click(screen.getByRole('button', { name: 'Copy painting color #F5F0E2' }))
    expect(writeText).toHaveBeenCalledWith('#F5F0E2')
    expect(await screen.findByText('Copied #F5F0E2')).toBeTruthy()
  } finally {
    if (originalClipboard) Object.defineProperty(navigator, 'clipboard', originalClipboard)
    else delete navigator.clipboard
  }
})

test('shows all five swatches and four previews using original colors', () => {
  const palette = ['#111122', '#F5F0E2', '#72513C', '#334455', '#884422']
  render(<WebPalette palette={palette} artwork={{ title: 'River Landscape', primaryImage: '/river.jpg' }} />)

  const swatches = screen.getByRole('list', { name: 'Painting palette' })
  expect(within(swatches).getAllByRole('button')).toHaveLength(5)
  const studies = screen.getByRole('list', { name: 'UI color studies' })
  const cards = within(studies).getAllByRole('listitem', { hidden: true })
  expect(cards).toHaveLength(4)
  cards.forEach(card => expect(palette).toContain(card.getAttribute('aria-label').split(' ').pop()))
  expect(within(studies).getByRole('heading', { name: 'River Landscape' })).toBeTruthy()
  expect(within(studies).queryByRole('img')).toBeNull()
  expect(within(studies).getAllByRole('listitem')).toHaveLength(1)
  fireEvent.click(screen.getByRole('button', { name: 'Next' }))
  expect(screen.getByText('2 of 4')).toBeTruthy()
  expect(within(studies).getByRole('heading', { name: 'Explore the collection' })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Previous' }))
  expect(within(studies).getByRole('heading', { name: 'River Landscape' })).toBeTruthy()
})

test('renders a study for a single unique swatch', () => {
  render(<WebPalette palette={['#777777', '#777777']} />)
  const studies = screen.getByRole('list', { name: 'UI color studies' })
  expect(within(studies).getAllByRole('listitem')).toHaveLength(1)
})
