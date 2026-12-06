import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react'
import { Alert, Box, Button, Link, TextField, Typography } from '@mui/material'
import { apiRequest } from '../utils/apiRequest'
import RoomPreview from './RoomPreview'

const RoomCarousel = lazy(() => import('./RoomCarousel'))

const colorQuestion = 'What can I notice about the colors?'
const decorQuestion = 'How could I use these colors at home?'

const suggestedQuestions = [
  colorQuestion,
  'Where does my eye go first?',
  'What feeling does this scene give me?'
]

const roomRoles = [
  { role: 'base', percentage: 60, use: 'Walls' },
  { role: 'supporting', percentage: 30, use: 'Rug' },
  { role: 'accent', percentage: 10, use: 'Cushions' }
]

const isHexColor = color => typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color)

function RoomPalette ({ colors, artworkColors }) {
  const headingId = useId()
  const structuredColors = (Array.isArray(colors) ? colors : []).filter(color =>
    typeof color?.role === 'string' && typeof color.use === 'string' &&
    isHexColor(color.hex) &&
    Number.isFinite(color.percentage) && color.percentage > 0 && color.percentage <= 100
  )
  const useArtworkColors = !structuredColors.length
  const fallbackColors = [...new Set(artworkColors.filter(isHexColor).map(color => color.toUpperCase()))]
  if (useArtworkColors && fallbackColors.length < roomRoles.length) return null

  const swatches = useArtworkColors
    ? roomRoles.map((entry, index) => ({ ...entry, hex: fallbackColors[index] }))
    : structuredColors

  const walls = swatches.find(color => color.role === 'base')?.hex
  const rug = swatches.find(color => color.role === 'supporting')?.hex
  const cushions = swatches.find(color => color.role === 'accent')?.hex

  return (
    <Box component='section' aria-labelledby={headingId} sx={{ mb: 3 }}>
      <Typography id={headingId} component='h3' variant='subtitle1' fontWeight={700} sx={{ mb: 1 }}>
        Room palette
      </Typography>
      {useArtworkColors && (
        <Typography variant='body2' sx={{ mb: 1.5 }}>Example using colors from the painting</Typography>
      )}
      {walls && rug && cushions && (
        <Suspense fallback={<RoomPreview walls={walls} rug={rug} cushions={cushions} />}>
          <RoomCarousel walls={walls} rug={rug} cushions={cushions} />
        </Suspense>
      )}
      <Box aria-hidden='true' sx={{ display: 'flex', height: '2rem', overflow: 'hidden', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
        {swatches.map(({ role, hex, percentage }, index) => (
          <Box key={`${role}-${index}`} sx={{ flexBasis: 0, flexGrow: percentage, backgroundColor: hex }} />
        ))}
      </Box>
      <Box component='ul' sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 8rem), 1fr))', gap: 1.5, listStyle: 'none', p: 0, mt: 1.5 }}>
        {swatches.map(({ role, hex, percentage, use }, index) => (
          <Box component='li' key={`${role}-${index}`} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <Box component='span' aria-hidden='true' sx={{ width: '0.85rem', height: '0.85rem', flexShrink: 0, border: '1px solid', borderColor: 'divider', borderRadius: '2px', backgroundColor: hex }} />
              <Typography component='span' fontWeight={700} sx={{ textTransform: 'capitalize' }}>{role}</Typography>
            </Box>
            <Typography variant='body2'>{hex} · {percentage}%</Typography>
            <Typography variant='body2'>{use}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  )
}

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

export default function GalleryGuide ({ painting, palette = [], decorOnly = false }) {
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
      if (text === decorQuestion || suggestedQuestions.includes(text)) {
        body.question = text
        body.perspective = text === decorQuestion ? 'decor' : 'guide'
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
    <Box component='section' aria-labelledby={headingId} sx={decorOnly ? { mt: 2 } : { mb: 5 }}>
      <Typography id={headingId} component='h2' variant='h5'
        className={decorOnly ? 'visually-hidden' : undefined} sx={{ mb: 2 }}>
        {decorOnly ? 'Use the palette at home' : 'Ask about this painting'}
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {(decorOnly ? [decorQuestion] : suggestedQuestions).map(text => (
          <Button key={text} variant='outlined' disabled={loading} onClick={() => askGallery(text)}
            sx={{ color: 'text.primary', borderColor: 'text.secondary', textTransform: 'none' }}>
            {text}
          </Button>
        ))}
      </Box>
      {!decorOnly && (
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
      )}
      <Box aria-live='polite' sx={{ mt: 2 }}>
        {askedQuestion && <Typography fontWeight={700} sx={{ mb: 1 }}>{askedQuestion}</Typography>}
        {loading && <Typography>Looking up the answer…</Typography>}
        {error && <Alert severity='error'>{error}</Alert>}
        {result && (
          <>
            {askedQuestion === decorQuestion && <RoomPalette colors={result.room_palette} artworkColors={palette} />}
            <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
              {result.answer.split(/\*\*([^*\n]+)\*\*/).map((part, index) =>
                index % 2 ? <strong key={index}>{renderAnswerColors(part)}</strong> : renderAnswerColors(part)
              )}
            </Typography>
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
