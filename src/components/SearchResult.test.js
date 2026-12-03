import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import SearchResult from './SearchResult'
import SemanticSearch from './SemanticSearch'

const originalFetch = global.fetch

beforeEach(() => { global.fetch = jest.fn() })
afterEach(() => { global.fetch = originalFetch })

function renderSearch (route = '/gallery/search') {
  render(<MemoryRouter initialEntries={[route]}><SearchResult /></MemoryRouter>)
  const form = screen.getByRole('search', { name: 'Search by meaning' })
  const input = within(form).getByRole('textbox', { name: 'Describe a painting' })
  return { form, input }
}

function response (items, mode) {
  return { ok: true, json: async () => items, headers: { get: () => mode } }
}

test('requires a description and limits input to 250 characters', () => {
  const { form, input } = renderSearch()
  fireEvent.change(input, { target: { value: '   ' } })
  fireEvent.submit(form)
  expect(input.maxLength).toBe(250)
  expect(screen.getByText('Enter a painting description.')).toBeTruthy()
  expect(document.activeElement).toBe(input)
  expect(global.fetch).not.toHaveBeenCalled()
})

test('sends the trimmed description and displays results in server order', async () => {
  let finish
  global.fetch.mockReturnValueOnce(new Promise(resolve => { finish = resolve }))
  const { form, input } = renderSearch()
  fireEvent.change(input, { target: { value: '  water & trees  ' } })
  fireEvent.submit(form)

  expect(screen.getByText('Searching…')).toBeTruthy()
  expect(screen.getByRole('progressbar', { name: 'Searching for paintings' }).hasAttribute('aria-valuenow')).toBe(false)
  expect(within(form).getByRole('button', { name: 'Find paintings' }).disabled).toBe(true)
  const url = new URL(global.fetch.mock.calls[0][0], 'http://localhost')
  expect(url.pathname).toMatch(/\/gallery\/semantic-search$/)
  expect(Object.fromEntries(url.searchParams)).toEqual({ q: 'water & trees', limit: '10' })

  finish(response([{ _id: 'z', title: 'Water' }, { _id: 'a', title: 'Trees' }], 'semantic'))
  const resultsSection = screen.getByRole('region', { name: 'Search by meaning' })
  const links = await within(resultsSection).findAllByRole('link')
  expect(links.map(link => link.getAttribute('href'))).toEqual(['/gallery/z', '/gallery/a'])
  expect(screen.queryByRole('progressbar', { name: 'Searching for paintings' })).toBeNull()
})

test('keeps title search separate and explains a title fallback', async () => {
  global.fetch
    .mockResolvedValueOnce(response([{ _id: 'title', title: 'River' }]))
    .mockResolvedValueOnce(response([{ _id: 'fallback', title: 'Quiet' }], 'title'))
  const { form, input } = renderSearch('/gallery/search?q=river')
  expect(await screen.findByRole('link', { name: 'River' })).toBeTruthy()
  expect(global.fetch.mock.calls[0][0]).toMatch(/\/gallery\/search\?q=river$/)

  fireEvent.change(input, { target: { value: 'quiet' } })
  fireEvent.submit(form)
  expect(await screen.findByText('Showing title matches because search by meaning is unavailable.')).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Quiet' })).toBeTruthy()
})

test('announces an empty response and allows retrying after an error', async () => {
  global.fetch.mockResolvedValueOnce({ ok: false, status: 503 })
  global.fetch.mockResolvedValueOnce(response([], 'semantic'))
  const { form, input } = renderSearch()
  fireEvent.change(input, { target: { value: 'ocean' } })
  fireEvent.submit(form)
  expect((await screen.findByRole('alert')).textContent).toBe('Search failed (503).')
  fireEvent.submit(form)
  expect(await screen.findByText('No paintings found. Try a different description.')).toBeTruthy()
})

test('the homepage form opens the results route and searches the URL description', async () => {
  global.fetch.mockResolvedValueOnce(response([{ _id: 'pond', title: 'Pond' }], 'semantic'))
  render(
    <MemoryRouter>
      <Routes>
        <Route path='/' element={<SemanticSearch onHomePage />} />
        <Route path='/gallery/search' element={<SearchResult />} />
      </Routes>
    </MemoryRouter>
  )
  expect(screen.getByRole('heading', { level: 1, name: 'Find a painting from memory' })).toBeTruthy()
  const form = screen.getByRole('search', { name: 'Find a painting from memory' })
  fireEvent.change(within(form).getByRole('textbox', { name: 'Describe a painting' }), {
    target: { value: '  water & trees  ' }
  })
  fireEvent.click(within(form).getByRole('button', { name: 'Search' }))

  expect(await screen.findByRole('heading', { name: 'Search artworks' })).toBeTruthy()
  expect(await screen.findByRole('link', { name: 'Pond' })).toBeTruthy()
  expect(screen.getByRole('textbox', { name: 'Describe a painting' }).value).toBe('water & trees')
  expect(global.fetch).toHaveBeenCalledTimes(1)
  expect(global.fetch.mock.calls[0][0]).toMatch(/semantic-search\?q=water\+%26\+trees&limit=10$/)
})

test('a homepage example opens semantic results with its description', async () => {
  global.fetch.mockResolvedValueOnce(response([{ _id: 'pond', title: 'Pond' }], 'semantic'))
  render(
    <MemoryRouter>
      <Routes>
        <Route path='/' element={<SemanticSearch onHomePage />} />
        <Route path='/gallery/search' element={<SearchResult />} />
      </Routes>
    </MemoryRouter>
  )
  fireEvent.click(screen.getByRole('link', { name: 'A quiet scene beside water' }))

  expect(await screen.findByRole('link', { name: 'Pond' })).toBeTruthy()
  const url = new URL(global.fetch.mock.calls[0][0], 'http://localhost')
  expect(url.searchParams.get('q')).toBe('A quiet scene beside water')
})

test('the search page has one artwork search and no gallery guide', () => {
  renderSearch()
  expect(screen.getAllByRole('textbox')).toHaveLength(1)
  expect(screen.queryByRole('heading', { name: 'Ask about this painting' })).toBeNull()
})
