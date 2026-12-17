import '../Stylesheets/ResetPassword.css'
import DataContext from '../Context/DataContext'
import Header from './Layout/Header'
import Footer from './Layout/Footer'
import { AuthContainer, AuthField, AuthButton, AuthNote } from './Layout/AuthComponents'
import { useState, useContext, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { FaLock, FaCircleCheck } from 'react-icons/fa6'
import { IoMdCloseCircleOutline } from "react-icons/io";


// Where logged in people are sent (they change their password from My Account instead)
const HOME_PATH = '/'

// Shortest password the backend accepts
const MIN_LENGTH = 8
// bcrypt ignores everything after 72 bytes, so the backend refuses longer passwords
const MAX_PASSWORD_BYTES = 72
const passwordTooLong = (password) => new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES
const TOO_LONG_MESSAGE = `Password is too long (at most ${MAX_PASSWORD_BYTES} bytes; some symbols and letters count as more than one)`

const ResetPassword = () => {
  const { api, authChecked, loggedIn } = useContext(DataContext)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  // The long code from the email link: /reset-password?token=...
  const token = searchParams.get('token') || ''

  const [password, setpassword] = useState('')
  const [confirm, setconfirm] = useState('')
  const [passwordError, setpasswordError] = useState('')
  const [confirmError, setconfirmError] = useState('')
  const [note, setnote] = useState('')
  const [loading, setloading] = useState(false)

  // form: the password boxes, done: password changed, badLink: no code, or the code is wrong or expired
  const [status, setstatus] = useState(token ? 'form' : 'badLink')

  // Logged in people do not belong here
  useEffect(() => {
    if (authChecked && loggedIn) navigate(HOME_PATH, { replace: true })
  }, [authChecked, loggedIn, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return

    // Check the boxes first
    let problem = false
    if (!password) {
      setpasswordError('Enter a new password')
      problem = true
    } else if (password.length < MIN_LENGTH) {
      setpasswordError(`Use at least ${MIN_LENGTH} characters`)
      problem = true
    } else if (passwordTooLong(password)){
      setpasswordError(TOO_LONG_MESSAGE)
      problem = true
    }
    if (!confirm) {
      setconfirmError('Confirm your password')
      problem = true
    } else if (confirm !== password) {
      setconfirmError('The passwords do not match')
      problem = true
    }
    if (problem) return

    setnote('')
    setloading(true)
    try {
      await api.post('/password/reset', { token, password })
      setstatus('done')
    } catch (err) {
      const code = err.response ? err.response.status : 0
      const details = code === 400 && err.response.data ? err.response.data.details : null
      if (code === 429) {
        setnote('Too many attempts. Please try again later.')
      } else if (code === 400) {
        // The backend named a problem with the password: show it under the box.
        // Anything else with a 400 means the link itself is no good.
        const passwordProblem = Array.isArray(details) ? details.find((item) => item.field === 'password') : null
        const tokenProblem = !Array.isArray(details) || details.some((item) => item.field === 'token')
        if (passwordProblem && !tokenProblem) {
          setpasswordError(passwordProblem.message)
        } else {
          setstatus('badLink')
        }
      } else {
        setnote('Something went wrong. Check your internet connection and try again.')
      }
    }
    setloading(false)
  }

  return (
    <div className='resetPage'>
      <Header/>
      {/* Password changed */}
      {status === 'done' && (
        <AuthContainer>
          <div className='resetMessage'>
            <p className='resetMessageText'>Password Reset Successful</p>
            <FaCircleCheck className='resetDoneIcon' />
            <p className='resetText'>Password changed. Please log in with your new password.</p>
            <Link className='resetMessageLink' to={'/login'}>Go to Login</Link>
          </div>
        </AuthContainer>
      )}

      {/* No code in the address, or the code is wrong, used or expired */}
      {status === 'badLink' && (
        <AuthContainer>
          <div className='resetMessage'>
            <p className='resetMessageText'>Password Reset Failed</p>
            <IoMdCloseCircleOutline className='resetBadIcon' />
            <p className='resetText'>This reset link is invalid or has expired. Please request a new one.</p>
            <Link className='resetMessageLink' to={'/forgot-password'}>Request a New Link</Link>
          </div>
        </AuthContainer>
      )}

      {status === 'form' && (
        <AuthContainer
          title='Reset your password'
          subtitle={status === 'form' ? 'Choose a new password for your account.' : ''}
        >
          {/* The password boxes */}
          {status === 'form' && (
            <form className='resetForm' onSubmit={handleSubmit} noValidate>
              <AuthField
                label='New password'
                icon={<FaLock />}
                type='password'
                name='password'
                value={password}
                onChange={(e) => { setpassword(e.target.value); setpasswordError(''); setnote('') }}
                error={passwordError}
                autoComplete='new-password'
              />
              <p className='resetHint'>At least {MIN_LENGTH} characters</p>
              <AuthField
                label='Confirm new password'
                icon={<FaLock />}
                type='password'
                name='confirm'
                value={confirm}
                onChange={(e) => { setconfirm(e.target.value); setconfirmError(''); setnote('') }}
                error={confirmError}
                autoComplete='new-password'
              />

              <AuthButton text='Reset password' loading={loading} loadingText='Resetting...' />
              <AuthNote text={note} />
            </form>
          )}
        </AuthContainer>
      )}

      <Footer/>
    </div>
  )
}

export default ResetPassword