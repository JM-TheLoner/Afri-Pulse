import { useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import DataContext from '../../Context/DataContext'
import AccountModal from './AccountModal'
import { AccountField, AccountNote } from './AccountField'
import '../../Stylesheets/AccountComponents.css'

// Where the person goes after the account is deleted
const HOME_PATH = '/'

// The popup for deleting the account. It asks for the password first.
const DeleteAccountModal = ({ onClose }) => {
  const { api, clearSession } = useContext(DataContext)
  const navigate = useNavigate()

  const [password, setpassword] = useState('')
  const [passwordError, setpasswordError] = useState('')
  const [note, setnote] = useState('')
  const [loading, setloading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return

    if (!password) {
      setpasswordError('Enter your password')
      return
    }

    setnote('')
    setloading(true)
    try {
      await api.delete('/account', { data: { password } })
      // The account is gone: clear the login here and go home
      clearSession()
      navigate(HOME_PATH, { replace: true })
      return
    } catch (err) {
      const status = err.response ? err.response.status : 0
      const data = (err.response && err.response.data) || {}
      if (status === 409) {
        // For example: pending bookings must be completed or cancelled first
        setnote(data.error || 'Your account cannot be deleted right now.')
      } else if (status === 400) {
        setpasswordError(data.error || 'Password is incorrect')
      } else if (status === 429) {
        setnote('Too many attempts. Please try again later.')
      } else {
        setnote('Something went wrong. Check your internet connection and try again.')
      }
    }
    setloading(false)
  }

  return (
    <AccountModal title='Delete account' onClose={onClose} canClose={!loading}>
      <form onSubmit={handleSubmit} noValidate>
        <p className='accountModalText'>
          This cannot be undone.<br/>
          You cannot delete your account while you have pending bookings.
        </p>
        <AccountField
          label='Enter your password to confirm'
          name='deletePassword'
          type='password'
          value={password}
          onChange={(e) => { setpassword(e.target.value); setpasswordError(''); setnote('') }}
          error={passwordError}
          autoComplete='current-password'
        />
        <AccountNote text={note} />
        <div className='accountModalButtons'>
          <button className='accountButton accountButtonGhost' type='button' onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button className='accountButton accountButtonDanger' type='submit' disabled={loading}>
            {loading ? 'Deleting...' : 'Delete account'}
          </button>
        </div>
      </form>
    </AccountModal>
  )
}

export default DeleteAccountModal
