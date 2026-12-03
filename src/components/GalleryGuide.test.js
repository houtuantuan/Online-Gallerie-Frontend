import { fireEvent, render, screen } from '@testing-library/react'
import GalleryGuide from './GalleryGuide'
import { apiRequest } from '../utils/apiRequest'

jest.mock('../utils/apiRequest')

const painting = { _id: 'pond', title: 'River Landscape', artistDisplayName: 'Rousseau' }

test('asks the guide and shows the answer with its source link', async () => {
  apiRequest.mockResolvedValueOnce({
    answer: '**River Landscape**\nwas painted by Rousseau [1].',
    sources: [{ number: 1, title: 'River Landscape', url: 'https://example.test/river' }]
  })

  render(<GalleryGuide painting={painting} />)
  fireEvent.click(screen.getByRole('button', { name: 'What details should I look for?' }))

  expect(apiRequest).toHaveBeenCalledWith('/gallery/ask', {
    method: 'POST',
    body: { question: 'About River Landscape by Rousseau: What details should I look for?', painting_id: 'pond' },
    signal: expect.any(AbortSignal)
  })
  const title = await screen.findByText('River Landscape', { selector: 'strong' })
  expect(title.parentElement.textContent).toBe('River Landscape\nwas painted by Rousseau [1].')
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
