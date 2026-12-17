import '../Stylesheets/ForgotPassword.css'
import DataContext from '../Context/DataContext'
import Header from './Layout/Header'
import Footer from './Layout/Footer'
import { AuthContainer, AuthField, AuthButton, AuthNote } from './Layout/AuthComponents'
import { useState, useContext, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaEnvelope } from 'react-icons/fa6'

// Where logged in people are sent (they change their password from My Account instead)
const HOME_PATH = '/'

// How long the button stays greyed out after it is pressed (milliseconds)
const WAIT_MS = 15000

// Shown if the server does not send its own wording
const SENT_MESSAGE = 'A reset link has been sent to that email. It remains valid for 10 minutes.'

// Simple check that an email looks like name@place.com
const emailLooksRight = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

const ForgotPassword = () => {
  const { api, savedEmail, authChecked, loggedIn } = useContext(DataContext)
  const navigate = useNavigate()

  // The email box starts with the email saved from the last login (if any)
  const [email, setemail] = useState(savedEmail || '')
  const [emailError, setemailError] = useState('')
  const [note, setnote] = useState('')
  const [noteKind, setnoteKind] = useState('bad')
  const [waiting, setwaiting] = useState(false)

  // Which press is the newest, which press has had a reply, and the 15 second timer
  const newestPress = useRef(0)
  const answeredPress = useRef(0)
  const timer = useRef(null)

  // Logged in people do not belong here
  useEffect(() => {
    if (authChecked && loggedIn) navigate(HOME_PATH, { replace: true })
  }, [authChecked, loggedIn, navigate])

  // Stop the timer if the person leaves the page
  useEffect(() => {
    return () => clearTimeout(timer.current)
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (waiting) return

    // Check the box first
    const cleanEmail = email.trim()
    if (!cleanEmail) {
      setemailError('Enter your email')
      return
    }
    if (!emailLooksRight(cleanEmail)) {
      setemailError('Enter a valid email')
      return
    }

    // This press is now the newest one. Replies to older presses are ignored.
    newestPress.current += 1
    const press = newestPress.current
    setnote('')
    setwaiting(true)

    // After 15 seconds the button works again. If there is still no reply, say so.
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      if (newestPress.current !== press) return
      setwaiting(false)
      if (answeredPress.current !== press) {
        setnoteKind('bad')
        setnote('Something went wrong. Check your internet connection and try again.')
      }
    }, WAIT_MS)

    try {
      const response = await api.post('/password/forgot', { email: cleanEmail })
      if (newestPress.current !== press) return
      answeredPress.current = press
      // Success: show the message. The button stays grey until the 15 seconds end.
      setnoteKind('good')
      setnote((response.data && response.data.message) || SENT_MESSAGE)
    } catch (err) {
      if (newestPress.current !== press) return
      answeredPress.current = press
      const status = err.response ? err.response.status : 0
      setnoteKind('bad')
      if (status === 429) {
        setnote('Too many attempts. Please try again later.')
      } else if (status === 400) {
        setnote('Please check your email and try again.')
      } else {
        setnote('Something went wrong. Check your internet connection and try again.')
      }
      // A failure frees the button straight away
      clearTimeout(timer.current)
      setwaiting(false)
    }
  }

  return (
    <div className='forgotPage'>
      <Header/>
      <AuthContainer
        title='Forgot your password?'
        subtitle='Enter your email and we will send you a link to reset it.'
      >
        <form className='forgotForm' onSubmit={handleSubmit} noValidate>
          <AuthField
            label='Email'
            icon={<FaEnvelope />}
            type='email'
            name='email'
            value={email}
            onChange={(e) => { setemail(e.target.value); setemailError('') }}
            error={emailError}
            autoComplete='email'
          />

          <AuthButton text='Send reset link' disabled={waiting} />
          <AuthNote text={note} kind={noteKind} />
        </form>
      </AuthContainer>
      <Footer/>
    </div>
  )
}

export default ForgotPassword