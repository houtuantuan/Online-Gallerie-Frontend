export async function apiRequest (
  path,
  { method = 'GET', token, body, signal, expectJson = true } = {}
) {
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  const response = await fetch(`${process.env.REACT_APP_BLOG_API}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal
  })

  if (!response.ok) {
    const payload = await response.json().catch(() => null)
    const message = payload?.error || payload?.message
    throw new Error(
      typeof message === 'string' && message
        ? message
        : `Request failed (HTTP ${response.status})`
    )
  }

  if (expectJson && response.status !== 204) return response.json()
}
