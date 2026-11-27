import * as React from 'react'
import Avatar from '@mui/material/Avatar'
import Button from '@mui/material/Button'
import CssBaseline from '@mui/material/CssBaseline'
import TextField from '@mui/material/TextField'
import FormControlLabel from '@mui/material/FormControlLabel'
import Checkbox from '@mui/material/Checkbox'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import Typography from '@mui/material/Typography'
import Container from '@mui/material/Container'
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import Loading from './Loading'
import { loginUser } from '../../utils/authUtils'

const SignIn = ({
  isAuthenticated,
  startSession,
  loadingAuthRequest
}) => {
  const [{ email, password }, setFormState] = useState({
    email: '',
    password: ''
  })

  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const busy = submitting || loadingAuthRequest

  const handleChange = e =>
    setFormState(prev => ({ ...prev, [e.target.id]: e.target.value }))

  const handleSubmit = async e => {
    e.preventDefault()
    if (busy) return
    setErrorMessage('')

    try {
      if (!email || !password)
        throw new Error('Email and password are required')
      setSubmitting(true)
      const { token } = await loginUser({ email, password })
      startSession(token)
      setSubmitted(true)
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loadingAuthRequest && !submitted) return <Loading />
  if (isAuthenticated) return <Navigate to='/' />

  // const handleSubmit = (event) => {
  //   event.preventDefault();
  //   const data = new FormData(event.currentTarget);
  //   console.log({
  //     email: data.get('email'),
  //     password: data.get('password'),
  //   });
  // };

  return (
    <Container maxWidth='xs'>
      <CssBaseline />
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          minHeight: '75vh'
        }}
      >
        <Avatar sx={{ m: 1, bgcolor: 'secondary.main' }}>
          <LockOutlinedIcon />
        </Avatar>
        <Typography component='h1' variant='h5'>
          Sign in
        </Typography>
        <Box component='form' onSubmit={handleSubmit} noValidate sx={{ mt: 1 }}>
          <TextField
            margin='normal'
            required
            fullWidth
            id='email'
            label='Email Address'
            type='email'
            name='email'
            autoComplete='email'
            onChange={handleChange}
          />
          <TextField
            margin='normal'
            required
            fullWidth
            name='password'
            label='Password'
            type='password'
            id='password'
            autoComplete='current-password'
            onChange={handleChange}
          />
          <FormControlLabel
            control={<Checkbox value='remember' color='primary' />}
            label='Remember me'
          />
          {errorMessage && <Typography role='alert' color='error.dark'>{errorMessage}</Typography>}
          <Button
            type='submit'
            aria-disabled={busy}
            fullWidth
            variant='contained'
            sx={{ mt: 3, mb: 2 }}
          >
            {busy ? 'Signing in…' : 'Sign In'}
          </Button>
          <Grid container>
            <Grid item>
              <Link to='/signup' variant='body2'>
                Don't have an account? Sign Up
              </Link>
            </Grid>
          </Grid>
        </Box>
      </Box>
    </Container>
  )
}

export default SignIn
