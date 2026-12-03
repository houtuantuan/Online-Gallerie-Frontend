import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Alert, Box, Button, LinearProgress, TextField, Typography } from '@mui/material'
import { Link, useNavigate } from 'react-router-dom'
import PaintingResults from './PaintingResults'

const exampleDescriptions = [
  'A quiet scene beside water',
  'A crowded room lit by candles',
  'A garden after the rain'
]

function meaningSearchPath (description) {
  return `/gallery/search?${new URLSearchParams({ meaning: description })}`
}

export default function SemanticSearch ({ initialDescription = '', onHomePage = false, showExamples = false }) {
  const navigate = useNavigate()
  const id = useId()
  const headingId = `${id}-heading`
  const [query, setQuery] = useState(initialDescription)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [descriptionError, setDescriptionError] = useState(false)
  const pending = useRef(null)
  const descriptionInput = useRef(null)
  const items = result?.items ?? []

  const search = useCallback(async description => {
    if (pending.current) return

    const controller = new AbortController()
    pending.current = controller
    setLoading(true)
    setDescriptionError(false)
    setError('')
    setResult(null)

    try {
      const params = new URLSearchParams({ q: description, limit: '10' })
      const response = await fetch(
        `${process.env.REACT_APP_BLOG_API}/gallery/semantic-search?${params}`,
        { signal: controller.signal }
      )
      if (!response.ok) throw new Error(`Search failed (${response.status}).`)

      const items = await response.json()
      if (controller.signal.aborted) return
      setResult({ items, mode: response.headers.get('X-Search-Mode') })
    } catch (error) {
      if (!controller.signal.aborted) setError(error.message)
    } finally {
      if (pending.current === controller) {
        pending.current = null
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    if (initialDescription) search(initialDescription)
    return () => {
      pending.current?.abort()
      pending.current = null
    }
  }, [initialDescription, search])

  function handleSubmit (event) {
    event.preventDefault()
    const description = query.trim()
    if (!description) {
      setDescriptionError(true)
      descriptionInput.current?.focus()
      return
    }

    if (onHomePage) {
      navigate(meaningSearchPath(description))
      return
    }

    search(description)
  }

  return (
    <Box
      component='section'
      aria-labelledby={headingId}
      sx={{ mb: onHomePage ? 0 : 5 }}
    >
      <Typography
        id={headingId}
        className={onHomePage ? undefined : 'visually-hidden'}
        component={onHomePage ? 'h1' : 'h2'}
        variant={onHomePage ? 'h3' : 'h5'}
        sx={{ mb: 2, ...(onHomePage && { fontSize: { xs: '2rem', md: '2.5rem' } }) }}
      >
        {onHomePage ? 'Find a painting from memory' : 'Search by meaning'}
      </Typography>
      {onHomePage && (
        <Typography sx={{ mb: 3 }}>
          Try AI-powered search. Describe the colors, setting, or mood you remember.
        </Typography>
      )}
      <Box
        component='form'
        role='search'
        aria-labelledby={headingId}
        onSubmit={handleSubmit}
        sx={{ display: 'flex', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2, mb: onHomePage ? 0 : 2 }}
      >
        <TextField
          id={`${id}-description`}
          placeholder='e.g. a quiet scene beside water'
          value={query}
          inputRef={descriptionInput}
          inputProps={{ maxLength: 250, 'aria-label': 'Describe a painting' }}
          error={descriptionError}
          helperText={descriptionError ? 'Enter a painting description.' : undefined}
          onChange={event => {
            setQuery(event.target.value)
            setDescriptionError(false)
          }}
          sx={{ flex: onHomePage ? '1 1 18rem' : '1 1 0', minWidth: 0, maxWidth: onHomePage ? 520 : undefined }}
        />
        <Button type='submit' variant='contained' disableElevation disabled={loading} sx={{ minHeight: 56, fontWeight: 'bold' }}>
          {onHomePage ? 'Search' : 'Find paintings'}
        </Button>
      </Box>
      {(onHomePage || (showExamples && !loading && !items.length)) && (
        <Box component='section' aria-labelledby={`${id}-examples`} sx={{ mt: 2 }}>
          <Typography id={`${id}-examples`} component='h2' variant='subtitle1' sx={{ mb: 1 }}>
            Try a search
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {exampleDescriptions.map(description => (
              <Button
                key={description}
                component={Link}
                to={meaningSearchPath(description)}
                variant='outlined'
                sx={{ color: 'text.primary', borderColor: 'text.secondary', textTransform: 'none' }}
              >
                {description}
              </Button>
            ))}
          </Box>
        </Box>
      )}
      {error && <Alert severity='error'>{error}</Alert>}
      <Box role='status' sx={{ mb: 2 }}>
        {loading && <Typography>Searching…</Typography>}
        {result?.mode === 'title' && (
          <Typography>Showing title matches because search by meaning is unavailable.</Typography>
        )}
        {result && !items.length && (
          <Typography>No paintings found. Try a different description.</Typography>
        )}
        {items.length > 0 && (
          <Typography fontWeight={700}>
            {items.length} {items.length === 1 ? 'painting' : 'paintings'} found
          </Typography>
        )}
      </Box>
      {loading && (
        <LinearProgress
          aria-label='Searching for paintings'
          sx={{ mb: 2, '& .MuiLinearProgress-bar': { bgcolor: 'text.primary' }, '@media (prefers-reduced-motion: reduce)': { display: 'none' } }}
        />
      )}
      <PaintingResults items={items} loading={loading} />
    </Box>
  )
}
