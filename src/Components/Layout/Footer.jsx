import '../../Stylesheets/Footer.css'
import { FaFacebookF, FaXTwitter, FaInstagram , FaLinkedinIn } from "react-icons/fa6";
import logoImg from '../../Assets/images/logoImg.png'

const Footer = () => {

  const year = new Date().getFullYear()

  const socials = [
    {key: 0, name: 'Instagram', href: '', icon: <FaInstagram className='socialImg'/> },
    {key: 1, name: 'Facebook', href: '', icon: <FaFacebookF className='socialImg'/> },
    {key: 2, name: 'X', href: '', icon: <FaXTwitter className='socialImg'/> },
    {key: 3, name: 'LinkedIn', href: '', icon: <FaLinkedinIn className='socialImg'/> }
  ]

  return (
    <footer className='Footer'>
      <div className='footerBrand'>
        <div className='footerLogoRow'>
          <img src={logoImg} className='footerLogo' alt='AfriPulse logo' />
          <span className='footerName'>AfriPulse</span>
        </div>
        <p className='footerTagline'>Together for a healthier Nigeria.</p>
      </div>

      <p className='footerCopy'>&copy; {year} AfriPulse. All rights reserved.</p>

      {/* Only shown on computer and tablet screens */}
      <div className='footerFollow'>
        <p className='followText'>Follow Us</p>
        <div className='socialRow'>
          {socials.map((social) => (
            <a
              key={social.key}
              href={social.href}
              className='socialLink'
              target='_blank'
              rel='noopener noreferrer'
              aria-label={social.name}
            >
              {social.icon}
            </a>
          ))}
        </div>
      </div>
    </footer>
  )
}

export default Footer