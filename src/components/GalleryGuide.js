import { useEffect, useId, useRef, useState } from 'react'
import { Alert, Box, Button, Link, TextField, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { apiRequest } from '../utils/apiRequest'

const colorQuestion = 'What can I notice about the colors?'

const similarQuestion = 'Find similar paintings'

const suggestedQuestions = [
  colorQuestion,
  'Where does my eye go first?',
  'What feeling does this scene give me?'
]

const isHexColor = color => typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color)

function renderAnswerColors (text) {
  const plainText = text.replace(/['`‘](#[0-9a-f]{6})['`’]/gi, '$1')
  return plainText.split(/(#[0-9a-f]{6})(?![0-9a-f])/gi).map((part, index) =>
    index % 2 ? (
      <Box key={index} component='span' sx={{ whiteSpace: 'nowrap' }}>
        {part}
        <Box
          component='span'
          aria-hidden='true'
          sx={{
            display: 'inline-block',
            width: '1em',
            height: '1em',
            marginInlineStart: '0.3em',
            verticalAlign: '-0.12em',
            backgroundColor: part,
            border: '1px solid #293720',
            borderRadius: '2px'
          }}
        />
      </Box>
    ) : part
  )
}

export default function GalleryGuide ({ painting, palette = [] }) {
  const headingId = useId()
  const [question, setQuestion] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const pending = useRef(null)
  const [askedQuestion, setAskedQuestion] = useState('')
  const context = [painting.title, painting.artistDisplayName].filter(Boolean).join(' by ').slice(0, 120)
  const contextPrefix = context ? `About ${context}: ` : ''
  const maxQuestionLength = 250 - contextPrefix.length
  const trimmedQuestion = question.trim()

  useEffect(() => () => pending.current?.abort(), [])

  async function askGallery (text) {
    if (!text || text.length > maxQuestionLength || pending.current) return

    const controller = new AbortController()
    pending.current = controller
    setAskedQuestion(text)
    setLoading(true)
    setResult(null)
    setError('')
    try {
      const body = { question: contextPrefix + text, painting_id: painting._id }
      if (text === similarQuestion) {
        body.question = text
        body.perspective = 'similar'
      } else if (suggestedQuestions.includes(text)) {
        body.question = text
        body.perspective = 'guide'
        const colors = palette.filter(isHexColor).slice(0, 5)
        if (colors.length) body.palette = colors
      }

      const answer = await apiRequest('/gallery/ask', {
        method: 'POST',
        body,
        signal: controller.signal
      })
      if (!controller.signal.aborted) setResult(answer)
    } catch {
      if (!controller.signal.aborted) {
        setError('The gallery guide is unavailable. Please try again.')
      }
    } finally {
      pending.current = null
      if (!controller.signal.aborted) setLoading(false)
    }
  }

  return (
    <Box component='section' aria-labelledby={headingId} sx={{ mb: 5 }}>
      <Typography id={headingId} component='h2' variant='h5' sx={{ mb: 2 }}>
        Ask about this painting
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {[...suggestedQuestions, similarQuestion].map(text => (
          <Button key={text} variant='outlined' disabled={loading} onClick={() => askGallery(text)}
            sx={{ color: 'text.primary', borderColor: 'text.secondary', textTransform: 'none' }}>
            {text}
          </Button>
        ))}
      </Box>
      <Box component='details' sx={{ mt: 2 }}>
        <Box component='summary' sx={{ cursor: 'pointer' }}>Ask your own question</Box>
        <Box component='form' aria-labelledby={headingId}
          onSubmit={event => {
            event.preventDefault()
            askGallery(trimmedQuestion)
          }}
          sx={{ display: 'flex', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2, mt: 2 }}>
          <TextField
            placeholder='What is this painting made of?'
            value={question}
            onChange={event => setQuestion(event.target.value)}
            inputProps={{ maxLength: maxQuestionLength, 'aria-label': 'Question about this painting' }}
            sx={{ flex: '1 1 18rem', minWidth: 0, maxWidth: 520 }}
          />
          <Button type='submit' variant='contained' disabled={loading || !trimmedQuestion}
            sx={{ minHeight: 56, fontWeight: 'bold' }}>
            Ask
          </Button>
        </Box>
      </Box>
      <Box aria-live='polite' sx={{ mt: 2 }}>
        {askedQuestion && <Typography fontWeight={700} sx={{ mb: 1 }}>{askedQuestion}</Typography>}
        {loading && <Typography>Looking up the answer…</Typography>}
        {error && <Alert severity='error'>{error}</Alert>}
        {result && (
          <>
            <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
              {result.answer.split(/\*\*([^*\n]+)\*\*/).map((part, index) =>
                index % 2 ? <strong key={index}>{renderAnswerColors(part)}</strong> : renderAnswerColors(part)
              )}
            </Typography>
            {result.recommendations?.length > 0 && (
              <Box component='ul' sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' }, gap: 1.5, listStyle: 'none', p: 0 }}>
                {result.recommendations.map(item => (
                  <Box component='li' key={item.painting_id}
                    sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
                    <Link component={RouterLink} to={`/gallery/${encodeURIComponent(item.painting_id)}`}
                      color='inherit' sx={{ display: 'block' }}>
                      {item.image_url && <Box component='img' src={item.image_url} alt='' loading='lazy'
                        sx={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', display: 'block' }} />}
                      <Typography component='span' fontWeight={700} sx={{ display: 'block', px: 1.5, pt: 1 }}>
                        {item.title || 'Untitled'}
                      </Typography>
                    </Link>
                    <Typography variant='body2' sx={{ p: 1.5, pt: 0.5 }}>{item.reason}</Typography>
                  </Box>
                ))}
              </Box>
            )}
            {result.sources.length > 0 && (
              <>
                <Typography component='h3' variant='subtitle1' sx={{ mt: 2 }}>Sources</Typography>
                <Box component='ul' sx={{ pl: 3 }}>
                  {result.sources.map(source => (
                    <li key={source.number}>
                      [{source.number}]{' '}
                      {/^https?:\/\//i.test(source.url) ? (
                        <Link href={source.url} target='_blank' rel='noreferrer' color='inherit'>{source.title || 'Untitled'}</Link>
                      ) : (source.title || 'Untitled')}
                    </li>
                  ))}
                </Box>
              </>
            )}
          </>
        )}
      </Box>
    </Box>
  )
}
