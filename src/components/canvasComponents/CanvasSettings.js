import ColorWheel from './ColorWheel'
import { useDispatch, useSelector } from 'react-redux'
import {
  changeBrushSize, selectBrushOptions, changeBrushDensity, changeMode, selectMode
} from '../../redux/brushSlice'
import { Box, Button, Container, Popover, Typography } from '@mui/material'
import { useState } from 'react'

const modes = [
  ['pen', 'Pen'],
  ['eraser', 'Eraser'],
  ['smudge', 'Smudge'],
  ['waterColor', 'Watercolor'],
  ['bristle', 'Bristle']
]

function BrushNumber ({ id, label, value, onChange }) {
  return (
    <div className='brush-number'>
      <label htmlFor={id}>{label}</label>
      <button type='button' aria-label={`Decrease ${label.toLowerCase()}`}
        onClick={() => onChange(Number(value) - 1)} disabled={Number(value) <= 0}>
        −
      </button>
      <input id={id} type='number' min={0} max={100} value={value}
        onChange={event => {
          const next = event.target.value
          if (next === '' || (Number(next) >= 0 && Number(next) <= 100)) onChange(next)
        }} />
      <button type='button' aria-label={`Increase ${label.toLowerCase()}`}
        onClick={() => onChange(Number(value) + 1)} disabled={Number(value) >= 100}>
        +
      </button>
    </div>
  )
}

export default function CanvasSettings ({ setbrushOptions }) {
  const brushOptions = useSelector(selectBrushOptions)
  const mode = useSelector(selectMode)
  const dispatch = useDispatch()
  const [anchor, setAnchor] = useState(null)
  const open = Boolean(anchor)

  return (
    <Container>
      <BrushNumber id='brushSize' label='Brush size' value={brushOptions.brushSize}
        onChange={value => dispatch(changeBrushSize(value))} />
      <BrushNumber id='brushDensity' label='Brush density' value={brushOptions.brushDensity}
        onChange={value => dispatch(changeBrushDensity(value))} />
      <Button
        aria-haspopup='dialog'
        aria-expanded={open}
        aria-controls={open ? 'brush-types' : undefined}
        variant='contained'
        onClick={event => setAnchor(event.currentTarget)}
      >
        Brush types
      </Button>
      <Popover
        open={open}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        PaperProps={{ id: 'brush-types', role: 'dialog', 'aria-modal': true, 'aria-labelledby': 'brush-types-title' }}
      >
        <Box sx={{ p: 2 }}>
          <Typography id='brush-types-title' component='h2' variant='h6'>Brushes</Typography>
          {modes.map(([value, label]) => (
            <Button key={value} aria-pressed={mode === value}
              variant={mode === value ? 'contained' : 'text'}
              sx={{ color: 'text.primary' }}
              onClick={() => dispatch(changeMode(value))}>
              {label}
            </Button>
          ))}
          <Button onClick={() => setAnchor(null)} sx={{ color: 'text.primary' }}>Close</Button>
        </Box>
      </Popover>
      <ColorWheel brushOptions={brushOptions} setbrushOptions={setbrushOptions} />
    </Container>
  )
}
