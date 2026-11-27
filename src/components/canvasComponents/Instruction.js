import { useState } from 'react'
import { Box, Button, Popover, Typography } from '@mui/material'

export default function Instruction () {
  const [anchor, setAnchor] = useState(null)
  const open = Boolean(anchor)

  return (
    <div>
      <Button
        aria-label='Drawing help'
        aria-haspopup='dialog'
        aria-expanded={open}
        aria-controls={open ? 'drawing-help' : undefined}
        variant='contained'
        onClick={event => setAnchor(event.currentTarget)}
      >
        ?
      </Button>
      <Popover
        open={open}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        PaperProps={{ id: 'drawing-help', role: 'dialog', 'aria-modal': true, 'aria-labelledby': 'drawing-help-title' }}
      >
        <Box sx={{ p: 2 }}>
          <Typography id='drawing-help-title' component='h2' variant='h6'>Drawing shortcuts</Typography>
          <p>Focus the drawing surface to use these shortcuts.</p>
          <ul>
            <li>Press Y to undo.</li>
            <li>Press Z to redo.</li>
            <li>Press D to clear the canvas.</li>
          </ul>
          <p>Hold Control while pointing at the drawing to sample a color.</p>
          <Button onClick={() => setAnchor(null)} sx={{ color: 'text.primary' }}>Close</Button>
        </Box>
      </Popover>
    </div>
  )
}
