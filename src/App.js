import './App.css'
import Overview from './components/Overview'
import Header from './components/Header.js'
import { ThemeProvider } from '@mui/material/styles'
import theme from './muiutils/themes'
import CanvasComp from './components/canvasComponents/CanvasInterface'
import { Navigate, Routes, Route } from 'react-router-dom'

import StickyFooter from './components/Footer'
import HomePage from './components/HomePage'
import SingleImage from './components/SingleImage'
import SearchResult from './components/SearchResult'
import TodayColor from './components/TodayColor'
import Loading from './components/loginComps/Loading'
import SignUp from './components/loginComps/SignUp'
import SignIn from './components/loginComps/SignIn'
import Profile from './components/Profile'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { useSession } from './utils/useSession'

function App () {
  const {
    token, user, isAuthenticated, loadingAuthRequest, startSession, logOut, removeAccount
  } = useSession()

  return (
    <div className='App'>
      <ThemeProvider theme={theme}>
        <Header
          isAuthenticated={isAuthenticated}
          theme={theme}
          logOut={logOut}
          user={user}
        ></Header>
        <Routes>
          <Route path='/' element={<HomePage />} />
          <Route
            path='/canvas'
            element={<CanvasComp />}
          />
          <Route
            path='/canvas/:_id'
            element={<CanvasComp />}
          />
          <Route
            path='/gallery'
            element={<Overview />}
          />
          <Route
            path='/gallery/search'
            element={<SearchResult />}
          />
          <Route
            path='/gallery/todayColor'
            element={<TodayColor />}
          />
          <Route
            path='/gallery/:_id'
            element={<SingleImage token={token} />}
            theme={theme}
          />
          <Route
            path='/signup'
            element={
              <SignUp
                isAuthenticated={isAuthenticated}
                startSession={startSession}
                loadingAuthRequest={loadingAuthRequest}
              />
            }
            theme={theme}
          />
          <Route
            path='/signin'
            element={
              <SignIn
                isAuthenticated={isAuthenticated}
                startSession={startSession}
                loadingAuthRequest={loadingAuthRequest}
              />
            }
            theme={theme}
          />
          <Route
            path='/profile'
            element={
              loadingAuthRequest ? (
                <Loading />
              ) : isAuthenticated ? (
                <Profile key={token} token={token} user={user} removeAccount={removeAccount} />
              ) : (
                <Navigate to='/signin' replace />
              )
            }
          ></Route>
        </Routes>
        <ToastContainer />
        <p />
        <StickyFooter></StickyFooter>
      </ThemeProvider>
    </div>
  )
}

export default App
