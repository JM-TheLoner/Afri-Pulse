import { useState, useContext } from 'react'
import DataContext from '../../Context/DataContext'
import AccountModal from './AccountModal'
import { AccountField, AccountNote } from './AccountField'
import '../../Stylesheets/AccountComponents.css'

// Shortest password the backend accepts, and the longest (bcrypt ignores everything after 72 bytes)
const MIN_LENGTH = 8
const MAX_PASSWORD_BYTES = 72
const passwordTooLong = (password) => new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES
const TOO_LONG_MESSAGE = `Password is too long (at most ${MAX_PASSWORD_BYTES} bytes; some symbols and letters count as more than one)`

// The popup for changing the password while logged in
const ChangePasswordModal = ({ onClose }) => {
  const { api, user, startSession } = useContext(DataContext)

  const [current, setcurrent] = useState('')
  const [fresh, setfresh] = useState('')
  const [confirm, setconfirm] = useState('')
  const [errors, seterrors] = useState({})
  const [note, setnote] = useState('')
  const [loading, setloading] = useState(false)
  const [done, setdone] = useState(false)

  const check = () => {
    const found = {}
    if (!current) found.current = 'Enter your current password'
    if (!fresh) found.fresh = 'Enter a new password'
    else if (fresh.length < MIN_LENGTH) found.fresh = `Use at least ${MIN_LENGTH} characters`
    else if (passwordTooLong(fresh)) found.fresh = TOO_LONG_MESSAGE
    else if (fresh === current) found.fresh = 'Choose a password different from the current one'
    if (!confirm) found.confirm = 'Confirm your new password'
    else if (confirm !== fresh) found.confirm = 'The passwords do not match'
    return found
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return

    const found = check()
    seterrors(found)
    if (Object.keys(found).length > 0) return

    setnote('')
    setloading(true)
    try {
      const response = await api.post('/password/change', { currentPassword: current, newPassword: fresh })
      // This device stays logged in with the new token. Every other device is logged out.
      startSession(response.data.accessToken, user)
      setdone(true)
    } catch (err) {
      const status = err.response ? err.response.status : 0
      const data = (err.response && err.response.data) || {}
      if (status === 429) {
        setnote('Too many attempts. Please try again later.')
      } else if (status === 400) {
        const details = Array.isArray(data.details) ? data.details : []
        const fromBackend = {}
        details.forEach((detail) => {
          if (detail.field === 'currentPassword' && !fromBackend.current) fromBackend.current = detail.message
          if (detail.field === 'newPassword' && !fromBackend.fresh) fromBackend.fresh = detail.message
        })
        if (Object.keys(fromBackend).length > 0) {
          seterrors(fromBackend)
        } else if (data.error === 'Current password is incorrect') {
          seterrors({ current: data.error })
        } else if (data.error) {
          seterrors({ fresh: data.error })
        } else {
          setnote('Please check your details and try again.')
        }
      } else {
        setnote('Something went wrong. Check your internet connection and try again.')
      }
    }
    setloading(false)
  }

  // After it worked
  if (done) {
    return (
      <AccountModal title='Change password' onClose={onClose}>
        <AccountNote kind='good' text='Password changed successfully. All other devices have been logged out.' />
        <div className='accountModalButtons'>
          <button className='accountButton' type='button' onClick={onClose}>Close</button>
        </div>
      </AccountModal>
    )
  }

  return (
    <AccountModal title='Change password' onClose={onClose} canClose={!loading}>
      <form onSubmit={handleSubmit} noValidate>
        <AccountField
          label='Current password'
          name='currentPassword'
          type='password'
          value={current}
          onChange={(e) => { setcurrent(e.target.value); seterrors({ ...errors, current: '' }); setnote('') }}
          error={errors.current}
          autoComplete='current-password'
        />
        <AccountField
          label='New password'
          name='newPassword'
          type='password'
          value={fresh}
          onChange={(e) => { setfresh(e.target.value); seterrors({ ...errors, fresh: '' }); setnote('') }}
          error={errors.fresh}
          hint={`At least ${MIN_LENGTH} characters`}
          autoComplete='new-password'
        />
        <AccountField
          label='Confirm new password'
          name='confirmPassword'
          type='password'
          value={confirm}
          onChange={(e) => { setconfirm(e.target.value); seterrors({ ...errors, confirm: '' }); setnote('') }}
          error={errors.confirm}
          autoComplete='new-password'
        />
        <AccountNote text={note} />
        <div className='accountModalButtons'>
          <button className='accountButton accountButtonGhost' type='button' onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button className='accountButton accountButtonSafe' type='submit' disabled={loading}>
            {loading ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    </AccountModal>
  )
}

export default ChangePasswordModal
