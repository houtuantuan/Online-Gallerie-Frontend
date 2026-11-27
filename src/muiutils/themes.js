import { createTheme } from '@mui/material/styles'

const theme = createTheme({
  palette: {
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
