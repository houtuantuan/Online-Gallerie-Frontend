import { createTheme } from '@mui/material/styles'

const theme = createTheme({
  components: {
    MuiButtonBase: { defaultProps: { disableRipple: true } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: ({ ownerState, theme }) => ({
          '&.Mui-focusVisible:not(.Mui-disabled)': {
            backgroundColor: ownerState.variant === 'contained'
              ? theme.palette[ownerState.color]?.main ?? theme.palette.grey[300]
              : 'transparent',
            transition: 'none'
          }
        })
      }
    },
    MuiCardActionArea: {
      styleOverrides: {
        root: {
          '&.Mui-focusVisible .MuiCardActionArea-focusHighlight': {
            backgroundColor: 'transparent',
            boxShadow: 'inset 0 0 0 2px #fff, inset 0 0 0 4px #293720',
            opacity: 1,
            transition: 'none'
          }
        }
      }
    }
  },
  palette: {
    action: {
      focus: 'transparent',
      focusOpacity: 0
    },
    text: {
      primary: '#293720'
    },
    primary: {
      light: '#fff0ef',
      main: '#d8dbbe',
      dark: '#a6b18c',
      contrastText: '#000'
    },
    secondary: {
      light: '#ffffff',
      main: '#f44336',
      dark: '#ba000d',
      contrastText: '#000'
    }
  },
  typography: {
    fontFamily: "josefin_sans"
  }
})

export default theme
