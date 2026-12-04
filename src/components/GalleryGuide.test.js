import { fireEvent, render, screen } from '@testing-library/react'
import GalleryGuide from './GalleryGuide'
import { apiRequest } from '../utils/apiRequest'

jest.mock('../utils/apiRequest')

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
