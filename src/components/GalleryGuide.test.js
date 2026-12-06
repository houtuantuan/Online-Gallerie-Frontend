import { fireEvent, render, screen, within } from '@testing-library/react'
import GalleryGuide from './GalleryGuide'
import { apiRequest } from '../utils/apiRequest'

jest.mock('../utils/apiRequest')
jest.mock('./RoomCarousel', () => require('./RoomPreview'))

const colorQuestion = 'What can I notice about the colors?'
const painting = { _id: 'pond', title: 'River Landscape', artistDisplayName: 'Rousseau' }

test('asks the guide and shows the answer with its source link', async () => {
  apiRequest.mockResolvedValueOnce({
    answer: '**River Landscape**\nwas painted by Rousseau [1]. Notice **`#352215`**.',
    sources: [{ number: 1, title: 'River Landscape', url: 'https://example.test/river' }]
  })

  const palette = ['#112233', '#223344', '#334455', '#445566', '#556677', '#667788']
  render(<GalleryGuide painting={painting} palette={palette} />)
  fireEvent.click(screen.getByRole('button', { name: colorQuestion }))

  expect(apiRequest).toHaveBeenCalledWith('/gallery/ask', {
    method: 'POST',
    body: {
      question: colorQuestion,
      painting_id: 'pond',
      perspective: 'guide',
      palette: palette.slice(0, 5)
    },
    signal: expect.any(AbortSignal)
  })
  const title = await screen.findByText('River Landscape', { selector: 'strong' })
  expect(title.parentElement.textContent).toBe('River Landscape\nwas painted by Rousseau [1]. Notice #352215.')
  expect(screen.getByText('#352215').lastElementChild.getAttribute('aria-hidden')).toBe('true')
  expect(screen.getByRole('link', { name: 'River Landscape' }).getAttribute('href')).toBe('https://example.test/river')
})

test('validates input and allows retrying after an error', async () => {
  apiRequest.mockRejectedValueOnce(new Error('Unavailable'))
  apiRequest.mockResolvedValueOnce({ answer: 'No citations needed.', sources: [] })
  render(<GalleryGuide painting={painting} />)

  fireEvent.click(screen.getByText('Ask your own question'))
  const field = screen.getByRole('textbox', { name: 'Question about this painting' })
  const ask = screen.getByRole('button', { name: 'Ask' })
  expect(field.maxLength + 'About River Landscape by Rousseau: '.length).toBe(250)
  fireEvent.change(field, { target: { value: '   ' } })
  expect(ask.disabled).toBe(true)

  fireEvent.change(field, { target: { value: 'What is a landscape?' } })
  fireEvent.click(ask)
  expect(ask.disabled).toBe(true)
  expect(await screen.findByRole('alert')).toBeTruthy()

  fireEvent.click(ask)
  expect(await screen.findByText('No citations needed.')).toBeTruthy()
  expect(screen.queryByRole('heading', { name: 'Sources' })).toBeNull()
})

test.each([
  colorQuestion,
  'Where does my eye go first?',
  'What feeling does this scene give me?'
])('sends the preset question without a palette when unavailable: %s', async question => {
  apiRequest.mockResolvedValueOnce({ answer: 'The catalog describes warm colors.', sources: [] })
  render(<GalleryGuide painting={painting} />)
  fireEvent.click(screen.getByRole('button', { name: question }))

  expect(apiRequest).toHaveBeenLastCalledWith('/gallery/ask', {
    method: 'POST',
    body: { question, painting_id: 'pond', perspective: 'guide' },
    signal: expect.any(AbortSignal)
  })
  expect(await screen.findByText('The catalog describes warm colors.')).toBeTruthy()
})

test('shows structured decor colors above the answer and keeps the request palette', async () => {
  const palette = ['#C7B58A', '#72805A', '#444A3B']
  apiRequest.mockResolvedValueOnce({
    room_palette: [
      { role: 'base', hex: '#C7B58A', percentage: 60, use: 'Walls' },
      { role: 'supporting', hex: '#72805A', percentage: 30, use: 'Rug' },
      { role: 'accent', hex: '#444A3B', percentage: 10, use: 'Cushions' }
    ],
    answer: 'Use warm neutrals for the walls.',
    sources: [{ number: 1, title: 'River Landscape', url: 'https://example.test/river' }]
  })

  render(<GalleryGuide painting={painting} palette={palette} decorOnly />)
  const question = 'How could I use these colors at home?'
  fireEvent.click(screen.getByRole('button', { name: question }))

  expect(apiRequest).toHaveBeenLastCalledWith('/gallery/ask', {
    method: 'POST',
    body: { question, painting_id: painting._id, perspective: 'decor', palette },
    signal: expect.any(AbortSignal)
  })
  const room = await screen.findByRole('region', { name: 'Room palette' })
  expect(within(room).getByRole('img', {
    name: 'Room preview with #C7B58A walls, a #72805A rug, and #444A3B cushions'
  })).toBeTruthy()
  expect(within(room).getAllByRole('listitem').map(item => item.textContent)).toEqual([
    'base#C7B58A · 60%Walls',
    'supporting#72805A · 30%Rug',
    'accent#444A3B · 10%Cushions'
  ])
  const answer = screen.getByText('Use warm neutrals for the walls.')
  expect(room.compareDocumentPosition(answer) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  expect(screen.getByRole('link', { name: 'River Landscape' })).toBeTruthy()
})

test('keeps the text-only decor answer when no room palette is returned', async () => {
  apiRequest.mockResolvedValueOnce({ answer: 'Use #C7B58A for the walls.', sources: [] })
  render(<GalleryGuide painting={painting} decorOnly />)
  fireEvent.click(screen.getByRole('button', { name: 'How could I use these colors at home?' }))

  expect(await screen.findByText('#C7B58A')).toBeTruthy()
  expect(screen.queryByRole('heading', { name: 'Room palette' })).toBeNull()
  expect(screen.queryByRole('img', { name: /room preview/i })).toBeNull()
})

test('previews the painting colors when the decor response contains only text', async () => {
  apiRequest.mockResolvedValueOnce({ answer: 'Try a warm wall color.', sources: [] })
  render(<GalleryGuide painting={painting} palette={['#112233', '#445566', '#778899']} decorOnly />)
  fireEvent.click(screen.getByRole('button', { name: 'How could I use these colors at home?' }))

  const room = await screen.findByRole('region', { name: 'Room palette' })
  expect(within(room).getByText('Example using colors from the painting')).toBeTruthy()
  expect(within(room).getByRole('img', {
    name: 'Room preview with #112233 walls, a #445566 rug, and #778899 cushions'
  })).toBeTruthy()
  expect(screen.getByText('Try a warm wall color.')).toBeTruthy()
})
