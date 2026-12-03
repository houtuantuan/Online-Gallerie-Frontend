import * as React from 'react'
import { styled, alpha } from '@mui/material/styles'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Toolbar from '@mui/material/Toolbar'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import InputBase from '@mui/material/InputBase'
import MenuIcon from '@mui/icons-material/Menu'
import SearchIcon from '@mui/icons-material/Search'
import {
  createSearchParams,
  Link,
  NavLink,
  useMatch,
  useNavigate
} from 'react-router-dom'
import '../css/navLink.css'
import Divider from '@mui/material/Divider'
import Drawer from '@mui/material/Drawer'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import CssBaseline from '@mui/material/CssBaseline'
import Button from '@mui/material/Button'
import { useState } from 'react'
import { Menu, MenuItem } from '@mui/material'
import AccountCircleIcon from '@mui/icons-material/AccountCircle'

const Search = styled('div')(({ theme }) => ({
  position: 'relative',
  borderRadius: theme.shape.borderRadius,
  backgroundColor: alpha(theme.palette.common.white, 0.15),
  '&:hover': {
    backgroundColor: alpha(theme.palette.common.white, 0.25)
  },
  marginLeft: 0,
  width: '100%',
  [theme.breakpoints.up('sm')]: {
    marginLeft: theme.spacing(1),
    width: 'auto'
  }
}))

const SearchIconWrapper = styled('div')(({ theme }) => ({
  padding: theme.spacing(0, 2),
  height: '100%',
  position: 'absolute',
  pointerEvents: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
}))

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: 'inherit',
  width: '100%',
  '& .MuiInputBase-input': {
    padding: theme.spacing(1, 1, 1, 0),
    // vertical padding + font size from searchIcon
    paddingLeft: `calc(1em + ${theme.spacing(4)})`,
    width: '100%',
    [theme.breakpoints.up('sm')]: {
      width: '12ch'
    }
  }
}))

function Header (props) {
  const { window, isAuthenticated, user, logOut } = props
  const isSearchPage = Boolean(useMatch('/gallery/search'))

  const initialState = [
    { name: 'Home', pathName: '', tag: 'home' },
    { name: 'Explore', pathName: 'gallery' },
    { name: 'Find a painting', pathName: 'gallery/search' },
    { name: 'Sign In', pathName: 'signin', tag: 'signIn' },
    { name: 'Sign Up', pathName: 'signup', tag: 'signUp' }
  ]

  const [anchorEl, setAnchorEl] = React.useState(null)
  const open = Boolean(anchorEl)
  const handleClick = event => {
    setAnchorEl(event.currentTarget)
  }
  const handleClose = () => {
    setAnchorEl(null)
  }

  const [navItems] = useState(initialState)

  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [value, setValue] = useState('')

  const handleDrawerToggle = () => {
    setMobileOpen(prevState => !prevState)
  }

  const drawer = (
    <Box component='nav' aria-label='Mobile navigation' sx={{ textAlign: 'center' }}>
      <Button onClick={handleDrawerToggle}>Close navigation</Button>
      <Typography variant='h6' sx={{ my: 2, textDecoration: 'none' }}>
        <Link to='/' onClick={handleDrawerToggle}>Color Gallery</Link>
      </Typography>
      <Divider />
      <List>
        {navItems.map(
          item =>
            !(
              (isAuthenticated && item.tag === 'signIn') ||
              (isAuthenticated && item.tag === 'signUp')
            ) && (
              <ListItem key={item.name} disablePadding>
                <ListItemButton
                  component={NavLink}
                  className='navLink'
                  end={item.pathName === '' || (isSearchPage && item.pathName === 'gallery')}
                  to={`/${item.pathName}`}
                  onClick={handleDrawerToggle}
                  sx={{ textAlign: 'center' }}
                >
                  <ListItemText primary={item.name} />
                </ListItemButton>
              </ListItem>
            )
        )}
      </List>
    </Box>
  )

  const container = window ? () => window().document.body : undefined

  const navigate = useNavigate()
  const goToSearchResult = event => {
    event.preventDefault()
    const query = value.trim()
    if (!query) return
    navigate({
      pathname: '/gallery/search',
      search: `?${createSearchParams({ q: query })}`
    })
    setValue('')
  }

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar component='nav' position='static' aria-label='Main navigation'>
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <IconButton
            color='inherit'
            aria-label='Open navigation'
            aria-expanded={mobileOpen}
            aria-controls='mobile-navigation'
            edge='start'
            onClick={handleDrawerToggle}
            sx={{ mr: 2, color: 'text.primary', display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography
            variant='h6'
            component='div'
            sx={{ flexGrow: 1, display: { xs: 'none', sm: 'block' } }}
          >
            <Link className='navLink' to='/'>
              <Typography
                variant='h5'
                fontWeight={'bold'}
                sx={{ color: 'text.primary' }}
              >
                Color Gallery
              </Typography>
            </Link>
          </Typography>
          <Box sx={{ display: { xs: 'none', sm: 'none', md: 'block' } }}>
            {navItems.map(
              item =>
                !(
                  (isAuthenticated && item.tag === 'signIn') ||
                  (isAuthenticated && item.tag === 'signUp')
                ) && (
                  <Button
                    component={NavLink}
                    key={item.name}
                    className='navLink'
                    end={item.pathName === '' || (isSearchPage && item.pathName === 'gallery')}
                    to={`/${item.pathName}`}
                    sx={{ color: 'text.primary', fontWeight: 700 }}
                  >
                    {item.name}
                  </Button>
                )
            )}
          </Box>
          <Toolbar
            component='form'
            role='search'
            aria-label='Artwork search'
            onSubmit={goToSearchResult}
            sx={{ display: 'flex', justifyContent: 'flex-end', minWidth: 0 }}
          >
            <Search>
              <SearchIconWrapper>
                <SearchIcon sx={{ color: 'text.primary' }} />
              </SearchIconWrapper>
              <StyledInputBase
                type='search'
                value={value}
                placeholder='Search…'
                inputProps={{ 'aria-label': 'Search artworks' }}
                onChange={event => {
                  setValue(event.target.value)
                }}
              />
            </Search>
            <Button
              type='submit'
              variant='contained'
              disableElevation
              sx={{ marginLeft: '7px', fontWeight: 'bold' }}
            >
              Search
            </Button>
          </Toolbar>
          {user && isAuthenticated && (
            <Box>
              <Button
                id='basic-button'
                aria-label='Account menu'
                aria-controls={open ? 'basic-menu' : undefined}
                aria-haspopup='menu'
                aria-expanded={open}
                onClick={handleClick}
              >
                <AccountCircleIcon fontSize='large' sx={{ color: 'text.primary' }} />
              </Button>
              <Menu
                id='basic-menu'
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                MenuListProps={{
                  'aria-labelledby': 'basic-button'
                }}
              >
                <MenuItem component={Link} to='/profile' onClick={handleClose}>
                  Profile
                </MenuItem>
                <MenuItem onClick={() => {
                  handleClose()
                  logOut()
                  navigate('/')
                }}>
                  Logout
                </MenuItem>
              </Menu>
            </Box>
          )}
        </Toolbar>
      </AppBar>
      <Drawer
        PaperProps={{ id: 'mobile-navigation', role: 'dialog', 'aria-modal': true, 'aria-label': 'Navigation menu' }}
        container={container}
        variant='temporary'
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true // Better open performance on mobile.
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: '100%' }
        }}
      >
        {drawer}
      </Drawer>
    </Box>
  )
}

export default Header
