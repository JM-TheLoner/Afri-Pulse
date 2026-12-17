import '../Stylesheets/Login.css'
import DataContext from '../Context/DataContext'
import { AuthContainer, AuthField, AuthButton, AuthNote } from './Layout/AuthComponents'
import Header from './Layout/Header'
import Footer from './Layout/Footer'
import { useState, useContext, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FaEnvelope, FaLock } from 'react-icons/fa6'

// Where people go after logging in
const ADMIN_PATH = '/admin/dashboard'
const BOOKING_PATH = '/bookings'
const HOME_PATH = '/account'

// The facility saved by "Make a request" when the person was logged out
const PENDING_KEY = 'pendingFacility'
const PENDING_MINUTES = 30

// Returns the saved facility id, or '' when there is none or it is older than 30 minutes.
// The booking page deletes it when it reads it, so it is only looked at here.
const readPendingFacility = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(PENDING_KEY))
    if (!saved || !saved.id || typeof saved.savedAt !== 'number') return ''
    if (Date.now() - saved.savedAt > PENDING_MINUTES * 60 * 1000) return ''
    return saved.id
  } catch (err) {
    return ''
  }
}

// Simple check that an email looks like name@place.com
const emailLooksRight = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

const Login = () => {
  const { api, startSession, saveEmail, savedEmail, authChecked, loggedIn, role } = useContext(DataContext)
  const navigate = useNavigate()

  // The email box starts with the email saved from the last login (if any)
  const [email, setemail] = useState(savedEmail || '')
  const [password, setpassword] = useState('')
  const [emailError, setemailError] = useState('')
  const [passwordError, setpasswordError] = useState('')
  const [note, setnote] = useState('')
  const [loading, setloading] = useState(false)

  // As soon as someone is logged in (just now, or already), send them on
  useEffect(() => {
    if (!authChecked || !loggedIn) return
    if (role === 'admin') {
      navigate(ADMIN_PATH, { replace: true })
      return
    }
    // a person who was in the middle of a request goes back to it
    const facilityId = role === 'user' ? readPendingFacility() : ''
    if (facilityId) {
      navigate(`${BOOKING_PATH}?facility=${encodeURIComponent(facilityId)}`, { replace: true })
      return
    }
    navigate(HOME_PATH, { replace: true })
  }, [authChecked, loggedIn, role, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return

    // Check the boxes first
    const cleanEmail = email.trim()
    let problem = false
    if (!cleanEmail) {
      setemailError('Enter your email')
      problem = true
    } else if (!emailLooksRight(cleanEmail)) {
      setemailError('Enter a valid email')
      problem = true
    }
    if (!password) {
      setpasswordError('Enter your password')
      problem = true
    }
    if (problem) return

    setnote('')
    setloading(true)
    try {
      const response = await api.post('/login', { email: cleanEmail, password })
      // Only after a good reply: start the session and remember the email
      saveEmail(cleanEmail)
      startSession(response.data.accessToken, response.data.user)
    } catch (err) {
      const status = err.response ? err.response.status : 0
      if (status === 401) {
        setnote('Incorrect email or password')
      } else if (status === 429) {
        setnote('Too many attempts. Please try again later.')
      } else if (status === 400) {
        setnote('Please check your details and try again.')
      } else {
        setnote('Something went wrong. Check your internet connection and try again.')
      }
    }
    setloading(false)
  }
  
  useEffect(()=>{
    window.scrollTo(0,0)
 }, [])

  return (
    <div className='loginPage'>
     <Header/>
     <AuthContainer
        title='Login to your account'
        subtitle='Please enter your details to continue'
        footer={<>New here? <Link to='/register'>Create an account</Link></>}
        >
        <form className='loginForm' onSubmit={handleSubmit} noValidate>
            <AuthField
            label='Email'
            icon={<FaEnvelope />}
            type='email'
            name='email'
            value={email}
            onChange={(e) => { setemail(e.target.value); setemailError(''); setnote('') }}
            error={emailError}
            autoComplete='email'
            />
            <AuthField
            label='Password'
            icon={<FaLock />}
            type='password'
            name='password'
            value={password}
            onChange={(e) => { setpassword(e.target.value); setpasswordError(''); setnote('') }}
            error={passwordError}
            autoComplete='current-password'
            />

            <div className='loginForgotRow'>
            <Link className='loginForgot' to='/forgot-password'>Forgot password?</Link>
            </div>

            <AuthButton text='Login' loading={loading} loadingText='Logging in...' />
            <AuthNote text={note} />
        </form>
      </AuthContainer>
      <Footer/>
    </div>
  )
}

export default Login