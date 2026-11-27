import { Box, CircularProgress, Typography } from '@mui/material'

export default function Loading () {
  return (
    <Box role='status' sx={{ display: 'flex', gap: 1, alignItems: 'center', p: 3 }}>
      <CircularProgress size={20} aria-hidden='true' sx={{ color: 'text.primary' }} />
      <Typography>Loading…</Typography>
    </Box>
  )
}
