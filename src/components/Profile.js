import { Alert, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Avatar from '@mui/material/Avatar'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import Box from '@mui/material/Box'
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs'
import 'react-tabs/style/react-tabs.css'
import List from '@mui/material/List'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import { apiRequest } from '../utils/apiRequest'

export default function Profile ({ token, user, removeAccount }) {
  const [favorites, setFavorites] = useState([])
  const [favoritesError, setFavoritesError] = useState('')
  const [open, setOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const controller = new AbortController()
    apiRequest('/users/like', { token, signal: controller.signal })
      .then(items => {
        if (!controller.signal.aborted) setFavorites(items)
      })
      .catch(error => {
        if (!controller.signal.aborted) setFavoritesError(error.message)
      })
    return () => controller.abort()
  }, [token])

  const handleClickOpen = () => {
    setDeleteError('')
    setOpen(true)
  }

  const handleClose = () => {
    if (!deleting) setOpen(false)
  }

  const deleteUser = async () => {
    if (deleting) return
    setDeleting(true)
    setDeleteError('')
    try {
      if (await removeAccount()) navigate('/', { replace: true })
    } catch (error) {
      setDeleteError(error.message)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          flexDirection: 'column',
          minHeight: '83vh',
          marginTop: '4em'
        }}
      >
        <h1 className='visually-hidden'>Profile</h1>
        <Tabs>
          <TabList aria-label='Profile sections'>
            <Tab>
              <Typography component='span' variant='h5'>My Account</Typography>
            </Tab>

            <Tab>
              <Typography component='span' variant='h5'>My Favorites</Typography>
            </Tab>
          </TabList>
          <TabPanel>
            <List>
              <ListItem>
                <ListItemText
                  primary='First Name'
                  secondary={user.firstName}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary='Last Name'
                  secondary={user.lastName}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary='E-Mail'
                  secondary={user.email}
                />
              </ListItem>
            </List>

            <Button
              sx={{ margin: '1em' }}
              color='warning'
              variant='outlined'
              onClick={handleClickOpen}
            >
              Delete your account
            </Button>
            <Dialog
              open={open}
              onClose={handleClose}
              aria-labelledby='alert-dialog-title'
              aria-describedby='alert-dialog-description'
            >
              <DialogTitle id='alert-dialog-title'>
                Delete your account?
              </DialogTitle>

              <DialogContent>
                <DialogContentText id='alert-dialog-description'>
                  This action permanently deletes your account.
                </DialogContentText>
                {deleteError && <Alert severity='error'>{deleteError}</Alert>}
              </DialogContent>
              <DialogActions>
                <Button onClick={handleClose} disabled={deleting} sx={{ color: 'black' }} autoFocus>
                  No
                </Button>
                <Button sx={{ color: 'black' }} onClick={deleteUser} disabled={deleting}>
                  {deleting ? 'Deleting…' : 'Yes'}
                </Button>
              </DialogActions>
            </Dialog>
          </TabPanel>
          <TabPanel>
            {favoritesError && <Alert severity='error'>{favoritesError}</Alert>}
            {favorites.map(el => (
              <ListItem
                key={el._id}
                sx={{
                  display: 'flex',
                  justifyContent: 'flex-start',
                  flexDirection: 'row',
                  width: '30%',
                  maxWidth: '500px',
                  minWidth: '350px'
                }}
              >
                <Avatar
                  alt={el.paintingTitle}
                  src={el.paintingUrl}
                  sx={{ width: 80, height: 80, margin: '1em' }}
                />
                <Link
                  to={`/gallery/${el.paintingId}`}
                  style={{ textDecoration: 'none', color: 'black' }}
                >
                  <ListItemText primary={el.paintingTitle} />
                </Link>
              </ListItem>
            ))}
          </TabPanel>
        </Tabs>
      </Box>
    </>
  )
}
