import { act, renderHook, waitFor } from '@testing-library/react'
import { useSession } from './useSession'

const originalFetch = global.fetch
const user = { firstName: 'Ada', email: 'ada@example.com' }

beforeEach(() => {
  localStorage.setItem('token', 'saved-token')
  global.fetch = jest.fn()
})

afterEach(() => {
  localStorage.clear()
  global.fetch = originalFetch
})

async function renderAuthenticatedSession () {
  global.fetch.mockResolvedValueOnce({ ok: true, json: async () => user })
  const view = renderHook(useSession)
  await waitFor(() => expect(view.result.current.user).toEqual(user))
  return view
}

test('a rejected account deletion preserves the session', async () => {
  const { result } = await renderAuthenticatedSession()
  global.fetch.mockResolvedValueOnce({
    ok: false,
    status: 500,
    json: async () => { throw new SyntaxError('Invalid JSON') }
  })

  await expect(result.current.removeAccount()).rejects.toThrow('Request failed (HTTP 500)')
  expect(result.current.isAuthenticated).toBe(true)
  expect(localStorage.getItem('token')).toBe('saved-token')
})

test('successful account deletion clears the token and user', async () => {
  const { result } = await renderAuthenticatedSession()
  global.fetch.mockResolvedValueOnce({ ok: true, status: 204 })

  await act(async () => {
    expect(await result.current.removeAccount()).toBe(true)
  })

  expect(global.fetch).toHaveBeenLastCalledWith(
    expect.stringContaining('/auth/me'),
    expect.objectContaining({
      method: 'DELETE',
      headers: { Authorization: 'Bearer saved-token' }
    })
  )
  expect(result.current.token).toBeNull()
  expect(result.current.user).toBeNull()
  expect(result.current.isAuthenticated).toBe(false)
  expect(localStorage.getItem('token')).toBeNull()
})

test('a late validation response cannot restore a logged-out session', async () => {
  let resolveRequest
  global.fetch.mockImplementationOnce(() => new Promise(resolve => {
    resolveRequest = resolve
  }))
  const { result } = renderHook(useSession)
  expect(result.current.loadingAuthRequest).toBe(true)

  act(() => result.current.logOut())
  await act(async () => {
    resolveRequest({ ok: true, json: async () => user })
  })

  expect(result.current.user).toBeNull()
  expect(result.current.loadingAuthRequest).toBe(false)
  expect(localStorage.getItem('token')).toBeNull()
})
