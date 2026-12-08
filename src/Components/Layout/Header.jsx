import '../../Stylesheets/Header.css'
import { Link, NavLink, useLocation } from 'react-router-dom'
import DataContext from '../../Context/DataContext'
import { useContext, useEffect, useState } from 'react'
import { FaBell } from "react-icons/fa6";
import { IoLogOutOutline } from "react-icons/io5";
import UserImg from '../../Assets/images/default_profile.jpg'
import logoImg from '../../Assets/images/logoImg.png'
import { FaFacebookF, FaXTwitter, FaInstagram , FaLinkedinIn } from "react-icons/fa6";

const Header = () => {

  const socials = [
    {key: 0, name: 'Instagram', href: '', icon: <FaInstagram className='menuSocialImg'/>},
    {key: 1, name: 'Facebook', href: '', icon: <FaFacebookF className='menuSocialImg'/>},
    {key: 2, name: 'X', href: '', icon: <FaXTwitter className='menuSocialImg'/>},
    {key: 3, name: 'LinkedIn', href: '', icon: <FaLinkedinIn className='menuSocialImg'/> }
  ]

  const { loggedIn, role, authChecked, logout } = useContext(DataContext)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  // Admins have no My account page, so their profile button and menu item go to the dashboard
  const accountPath = role === 'admin' ? '/admin/dashboard' : '/account'
  const accountWord = role === 'admin' ? 'Dashboard' : 'Profile'

  // Wait for the first session check, so the Login button does not flash for someone who is logged in
  const showLogin = authChecked && !loggedIn
  const showAccount = authChecked && loggedIn

  const links = [
    { to: '/', word: 'Home' },
    { to: '/about', word: 'About' },
    { to: '/faq', word: 'FAQ' },
    { to: '/contact', word: 'Contact' }
  ]

  const closeMenu = () => {
    setMenuOpen(false)
  }

  const handleLogout = async () => {
    closeMenu()
    await logout()
  }

  // Lock the page behind the menu while it is open
  useEffect(() => {
    if (!menuOpen) return
    const previousBodyOverflow = document.body.style.overflow
    const previousDocumentOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousBodyOverflow
      document.documentElement.style.overflow = previousDocumentOverflow
    }
  }, [menuOpen])

  // Close the menu with the Escape key
  useEffect(() => {
    if (!menuOpen) return
    const handleKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [menuOpen])

  // Close the menu whenever the page changes
  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  const linkClass = ({ isActive }) => isActive ? 'navLink navLinkActive' : 'navLink'
  const menuLinkClass = ({ isActive }) => isActive ? 'menuLink menuLinkActive' : 'menuLink'

  // The bell has no number or badge for now. A badge can be added to it later.
  const bell = (
    <Link to='/notifications' className='bellBtn' aria-label='Notifications'>
      <FaBell className='bellImg'/>
    </Link>
  )

  return (
    <>
      {/* Computer and tablet header */}
      <header className='Header'>
        <div className='topBar'>
          <Link to='/' className='brand'>
            <img src={logoImg} className='logoImg' alt='AfriPulse logo' />
            <span className='brandName'>AfriPulse</span>
          </Link>

          <nav className='navLinks' aria-label='Main'>
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === '/'} className={linkClass}>
                {link.word}
              </NavLink>
            ))}
          </nav>

          <div className='barRight'>
            {showLogin && (
              <Link to='/login' className='loginBtn'>Login</Link>
            )}
            {showAccount && (
              <>
                {bell}
                <Link to={accountPath} className='profileBtn' aria-label={accountWord}>
                  <img src={UserImg} className='profileImg' alt='Profile' />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

    {/* Mobile header */}
      <header className='smallHeader'>
        <div className='smallBar'>
          <Link to='/' className='brand'>
            <img src={logoImg} className='logoImg' alt='AfriPulse logo' />
            <span className='brandName'>AfriPulse</span>
          </Link>
          <div className='smallBarRight'>
            {showAccount && bell}
            <button
              className={menuOpen ? 'hamburger hamburgerActive' : 'hamburger'}
              onClick={() => setMenuOpen(true)}
              aria-label='Open menu'
              aria-expanded={menuOpen}
            >
              <span className='bar'></span>
              <span className='bar'></span>
              <span className='bar'></span>
            </button>
          </div>
        </div>

        <div className={menuOpen ? 'menuCover menuCoverOpen' : 'menuCover'}>
          <div className='menuBackdrop' onClick={closeMenu}></div>
          <nav className='menuPanel' aria-label='Menu'>
            <div className='menuTop'>
              <Link to='/' className='brand' onClick={closeMenu}>
                <img src={logoImg} className='logoImg' alt='AfriPulse logo' />
              </Link>
              <div className='menuTopRight'>
                {showAccount && bell}
                <button className='closeBtn' onClick={closeMenu} aria-label='Close menu'>
                  <span className='closeBar'></span>
                  <span className='closeBar'></span>
                </button>
              </div>
            </div>

            <div className='menuLinks'>
              {links.map((link) => (
                <NavLink key={link.to} to={link.to} end={link.to === '/'} className={menuLinkClass} onClick={closeMenu}>
                  {link.word}
                </NavLink>
              ))}
              {showLogin && (
                <NavLink to='/login' className={menuLinkClass} onClick={closeMenu}>Login</NavLink>
              )}
              {showAccount && (
                <NavLink to={accountPath} className={menuLinkClass} onClick={closeMenu}>{accountWord}</NavLink>
              )}
            </div>

            <div className='menuBottom'>
              <div className='menuSocials'>
                {socials.map(({ name, href, icon }) => (
                  <a
                    key={name}
                    href={href}
                    className='menuSocialLink'
                    target='_blank'
                    rel='noopener noreferrer'
                    aria-label={name}
                  >
                    {icon}
                  </a>
                ))}
              </div>
              {showAccount && (
                <div className='menuLogout'>
                  <button className='logoutBtn' onClick={handleLogout}>
                    <IoLogOutOutline className='logoutImg'/>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </nav>
        </div>
      </header>
    </>
  )
}

export default Header