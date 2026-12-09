import GalleryGuide from './GalleryGuide'
import WebPalette from './WebPalette'
import React from 'react'
import { useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Card from '@mui/material/Card'
import CardMedia from '@mui/material/CardMedia'
import Typography from '@mui/material/Typography'
import {
  CardActionArea,
  IconButton,
  Box,
  Button,
  Divider,
  Container,
  Link as MuiLink
} from '@mui/material'
import FavoriteIcon from '@mui/icons-material/Favorite'
import { getPalette } from 'color-thief-react'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import { addImage } from '../redux/itemSlice'
import { addColor } from '../redux/colorSlice'

import Modal from '@mui/material/Modal'
import ZoomInIcon from '@mui/icons-material/ZoomIn'
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder'
import { useDispatch } from 'react-redux'
import { toast } from 'react-toastify'



export default function SingleImage ({ token }) {
  const { _id } = useParams()
  const [image, setImage] = useState()
  const [palette, setPalette] = useState([])
  const [loadingPalette, setLoadingPalette] = useState(false)
  const [liked, setLiked] = useState(false)
  const [favoritePending, setFavoritePending] = useState(Boolean(token))
  const dispatch = useDispatch()
  const [open, setOpen] = useState(false)
  const handleOpen = () => setOpen(true)
  const handleClose = () => setOpen(false)

  const handleFavorite = async () => {
    if (!image || favoritePending) return
    if (!token) {
      window.alert('Please login first')
      return
    }
    const nextLiked = !liked
    setFavoritePending(true)
    try {
      const response = await fetch(`${process.env.REACT_APP_BLOG_API}/users/like`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          paintingId: image && image._id,
          paintingUrl: image && image.primaryImageSmall,
          paintingTitle: image && image.title,
          liked: nextLiked
        })
      })
      if (!response.ok) throw new Error('Favorite update failed')
      setLiked(nextLiked)
    } catch {
      toast.error('Could not update your favorites. Please try again.')
    } finally {
      setFavoritePending(false)
    }
  }

  const fetchData = async () => {
    try {
      const getData = await fetch(`${process.env.REACT_APP_BLOG_API}/gallery/${_id}`)
      if (!getData)
        throw new Error(`Request failes with a status of ${getData.status}`)
      const parseData = await getData.json()
      setImage(parseData)
      dispatch(addImage(parseData || ''))
      
    } catch (error) {
      // console.log(error.message)
    }
  }

  const fetchFavorite = async () => {
    try {
      const getData = await fetch(`${process.env.REACT_APP_BLOG_API}/users/like/${_id}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      const parseData = await getData.json()

      if (parseData.length === 0) {
        setLiked(false)
      } else {
        setLiked(true)
      }
    } catch (error) {
      setLiked(false)
      // console.log(error.message)
    } finally {
      setFavoritePending(false)
    }
  }

  useEffect(() => {
    fetchData()
    token && fetchFavorite()
  }, [])

  const imageUrl = image?.primaryImage

  useEffect(() => {
    if (!imageUrl) return

    const controller = new AbortController()
    setPalette([])
    setLoadingPalette(true)

    async function loadPalette () {
      let objectUrl
      try {
        const response = await fetch(`${process.env.REACT_APP_BLOG_API}/gallery/color`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: imageUrl }),
          signal: controller.signal
        })
        if (!response.ok) return
        const blob = await response.blob()
        if (controller.signal.aborted) return
        objectUrl = URL.createObjectURL(blob)
        const colors = await getPalette(objectUrl, 5, 'hex', 'Anonymous')
        if (!controller.signal.aborted) {
          setPalette(colors)
          dispatch(addColor(colors))
        }
      } catch {
        // The painting and guide remain available if color extraction fails.
      } finally {
        if (objectUrl) URL.revokeObjectURL(objectUrl)
        if (!controller.signal.aborted) setLoadingPalette(false)
      }
    }

    loadPalette()
    return () => controller.abort()
  }, [imageUrl, dispatch])

  return (
    <Box>
      <h1 className='visually-hidden'>{image?.title || 'Artwork details'}</h1>
      <Container maxWidth='md' sx={{ mt: 5 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' },
            gridTemplateAreas: { xs: '"painting" "guide"', md: '"guide painting"' },
            alignItems: 'start',
            gap: { xs: 3, md: 5 }
          }}
        >
          <Box sx={{ gridArea: 'painting', maxWidth: 375, mx: 'auto', minWidth: 0 }}>
            <Card
              sx={{
                // maxWidth: 400,
                // maxHeight: 500,
                border: 'solid',
                borderColor: '#F1F6F9',
                borderWidth: '15px'
              }}
            >
              {image && (
                <CardActionArea
                  onClick={handleOpen}
                  aria-label={`Enlarge ${image.title || 'artwork'}`}
                  aria-haspopup='dialog'
                >
                  <CardMedia
                    component='img'
                    width='auto'
                    height='400'
                    image={image.primaryImage}
                    alt={image.title}
                  />
                </CardActionArea>
              )}
              {image && (
                <Modal
                  open={open}
                  onClose={handleClose}
                  sx={{ display: 'flex', justifyContent: 'center' }}
                >
                  <Box
                    role='dialog'
                    aria-modal='true'
                    aria-label={image.title ? `Enlarged view of ${image.title}` : 'Enlarged artwork'}
                    sx={{
                      // transform: 'translate(-50%, -50%)',
                      maxHeight: '90vh',
                      height: 750,
                      maxWidth: '80vw',
                      width: 'auto',
                      bgcolor: 'background.paper',
                      border: '2px solid #000',

                      boxShadow: 24,
                      p: 2,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center'
                    }}
                  >
                    <Button autoFocus onClick={handleClose} sx={{ alignSelf: 'flex-end', color: 'text.primary' }}>
                      Close
                    </Button>
                    <img
                      style={{ minHeight: 0, maxWidth: '100%', objectFit: 'contain' }}
                      alt={image.title}
                      src={image.primaryImage}
                    />
                  </Box>
                </Modal>
              )}
            </Card>
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
              <IconButton aria-label='Enlarge artwork' onClick={handleOpen} disabled={!image}>
                <ZoomInIcon />
              </IconButton>
              <IconButton aria-label='Favorite artwork' aria-pressed={liked} disabled={!image || favoritePending} onClick={handleFavorite} sx={{ color: 'black' }}>
                {liked ? (
                  <FavoriteIcon sx={{ color: '#ad4f39' }}></FavoriteIcon>
                ) : (
                  <FavoriteBorderIcon />
                )}
              </IconButton>
            </Box>
          </Box>
          {image?._id === _id && (
            <Box sx={{ gridArea: 'guide', minWidth: 0 }}>
              <GalleryGuide key={_id} painting={image} palette={palette} />
            </Box>
          )}
        </Box>
        <Divider sx={{ mt: 3 }} />
      </Container>
      <Container maxWidth='md' sx={{ mt: 4 }}>
        <Box sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' },
          gap: { xs: 3, md: 5 }
        }}>
          <Box>
            <Typography variant='h5' component='h2'>Artwork Details</Typography>
            <List>
              {image && (
                <>
                  <ListItem>
                    <ListItemText primary='Title' secondary={image.title} />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary='Artist'
                      secondary={image.artistDisplayName}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary='Date' secondary={image.objectDate} />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary='Medium' secondary={image.medium} />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary='Dimensions'
                      secondary={image.dimensions}
                    />
                  </ListItem>

                  {/^https?:\/\//i.test(image.objectURL) && (
                    <ListItem>
                      <ListItemText
                        primary='Learn more'
                        secondary={
                          <MuiLink href={image.objectURL} color='text.primary' underline='always' sx={{ overflowWrap: 'anywhere' }}>
                            {image.objectURL}
                          </MuiLink>
                        }
                      />
                    </ListItem>
                  )}
                </>
              )}
            </List>
          </Box>
          {loadingPalette && <Typography role='status'>Loading colors…</Typography>}
          {!loadingPalette && palette.length > 0 && image?._id === _id && (
            <WebPalette palette={palette} artwork={image} />
          )}
        </Box>
      </Container>
    </Box>
  )
}
