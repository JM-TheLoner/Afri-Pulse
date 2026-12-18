import '../Stylesheets/MyAccount.css'
import Header from './Layout/Header'
import Footer from './Layout/Footer'
import AccountInfo from './Layout/AccountInfo'
import Statistics from './Layout/Statistics'
import RequestHistory from './Layout/RequestHistory'
import Notifications from './Layout/Notifications'
import DataContext from '../Context/DataContext'
import { useState, useContext, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaUser, FaChartColumn, FaClockRotateLeft, FaBell } from 'react-icons/fa6'

// Where people go if they should not be on this page
const LOGIN_PATH = '/login'
const ADMIN_PATH = '/admin/dashboard'

// The options in the selector (the panels are picked below)
const options = [
  { id: 'info', name: 'Account information', icon: <FaUser /> },
  { id: 'stats', name: 'Statistics', icon: <FaChartColumn /> },
  { id: 'history', name: 'Booking history', icon: <FaClockRotateLeft /> },
  { id: 'notifications', name: 'Notifications', icon: <FaBell /> },
]

const MyAccount = () => {
  const { authChecked, loggedIn, role } = useContext(DataContext)
  const navigate = useNavigate()

  const [selected, setselected] = useState('info')

  // Not logged in goes to login, admins go to their dashboard
  useEffect(() => {
    if (!authChecked) return
    if (!loggedIn) navigate(LOGIN_PATH, { replace: true })
    else if (role === 'admin') navigate(ADMIN_PATH, { replace: true })
  }, [authChecked, loggedIn, role, navigate])

  const allowed = authChecked && loggedIn && role !== 'admin'
  const current = options.find((option) => option.id === selected)

  useEffect(()=>{
    window.scrollTo(0,0)
  }, [])
  return (
    <div className='myAccountPage'>
      <Header />
      <div className='myAccount'>
        {allowed && (
          <div className='myAccountLayout'>
            {/* Left side: the selector */}
            <div className='myAccountLeft'>
              <h1 className='myAccountTitle'>My Account</h1>
              <div className='myAccountOptions'>
                {options.map((option) => (
                  <button
                    key={option.id}
                    type='button'
                    className={selected === option.id ? 'myAccountOptionBtn myAccountOptionBtnActive' : 'myAccountOptionBtn'}
                    onClick={() => setselected(option.id)}
                    aria-current={selected === option.id ? 'page' : undefined}
                  >
                    <span className='myAccountOptionIcon'>{option.icon}</span>
                    <span className='myAccountOptionName'>{option.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Right side: the panel for the selected option */}
            <div className='myAccountRight' aria-label={current.name}>
              {selected === 'info' && <AccountInfo />}
              {selected === 'stats' && <Statistics />}
              {selected === 'history' && <RequestHistory />}
              {selected === 'notifications' && <Notifications />}
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  )
}

export default MyAccount