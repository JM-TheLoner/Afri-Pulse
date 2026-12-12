import '../Stylesheets/Contact.css'
import Header from './Layout/Header'
import Footer from './Layout/Footer'
import Reveal from './Effects/Reveal'
import ReverseReveal from './Effects/ReverseReveal'
import { useRef, useState } from 'react'
import emailjs from '@emailjs/browser'
import { FaFacebookF, FaInstagram, FaXTwitter, FaLinkedinIn } from 'react-icons/fa6'

const SERVICE_ID = ''
const TEMPLATE_ID = ''
const PUBLIC_KEY = ''

const socials = [
  { name: 'Facebook', icon: FaFacebookF, username: 'Test Link', href: '' },
  { name: 'Instagram', icon: FaInstagram, username: 'Test_Link', href: '' },
  { name: 'X', icon: FaXTwitter, username: 'TestLink01', href: '' },
  { name: 'LinkedIn', icon: FaLinkedinIn, username: 'Link Test', href: '' },
]

const emailLooksRight = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

const Contact = () => {
  const form = useRef()

  const [fromName, setFromName] = useState('')
  const [fromEmail, setFromEmail] = useState('')
  const [message, setMessage] = useState('')
  // formError: '' | 'empty' | 'email'  (problem with the fields)
  const [formError, setFormError] = useState('')
  // sendState: '' | 'sending' | 'sent' | 'failed'  (result of sending)
  const [sendState, setSendState] = useState('')

  // Typing clears the old messages
  const clearNotes = () => {
    if (formError) setFormError('')
    if (sendState === 'sent' || sendState === 'failed') setSendState('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (sendState === 'sending') return

    // Check the fields first
    if (!fromName.trim() || !fromEmail.trim() || !message.trim()) {
      setFormError('empty')
      setSendState('')
      return
    }
    if (!emailLooksRight(fromEmail.trim())) {
      setFormError('email')
      setSendState('')
      return
    }

    setFormError('')
    setSendState('sending')
    try {
      await emailjs.sendForm(SERVICE_ID, TEMPLATE_ID, form.current, { publicKey: PUBLIC_KEY })
      setFromName('')
      setFromEmail('')
      setMessage('')
      setSendState('sent')
    } catch (error) {
      console.log('FAILED...', error)
      setSendState('failed')
    }
  }

  // The one line under the button
  let note = ''
  let noteClass = 'contactNote'
  if (formError === 'empty') {
    note = 'Please fill in all fields'
    noteClass = 'contactNote contactNoteBad'
  } else if (formError === 'email') {
    note = 'Please enter a valid email'
    noteClass = 'contactNote contactNoteBad'
  } else if (sendState === 'sent') {
    note = 'Message sent'
    noteClass = 'contactNote contactNoteGood'
  } else if (sendState === 'failed') {
    note = 'Something went wrong, please try again'
    noteClass = 'contactNote contactNoteBad'
  }

  return (
    <div className='Contact'>
      <Header/>
      <div className='contactLayout'>
        {/* Left side: heading and text */}
        <Reveal className='contactLeft'>
          <h1 className='contactTitle'>
            <span className='contactTitleLine'>Let's</span>
            <span className='contactTitleLine'>Work</span>
            <span className='contactTitleLine'>Together</span>
          </h1>
          <p className='contactText'>
            Have a question, need assistance, or want to share something with us? We're always happy to hear from you.
          </p>
          <p className='contactText'>
            Whether you're looking for blood, interested in donating, representing a facility, or simply want to learn more, feel free to reach out.
          </p>
        </Reveal>

        {/* Right side: form and social links */}
        <ReverseReveal className='contactRight'>
          <form className='contactForm' ref={form} onSubmit={handleSubmit} noValidate>
            <div className='contactRow'>
              <input
                className={formError === 'empty' && !fromName.trim() ? 'contactInput contactInputBad' : 'contactInput'}
                type='text'
                name='from_name'
                placeholder='Enter your name'
                value={fromName}
                onChange={(e) => { setFromName(e.target.value); clearNotes() }}
              />
              <input
                className={(formError === 'empty' && !fromEmail.trim()) || formError === 'email' ? 'contactInput contactInputBad' : 'contactInput'}
                type='email'
                name='from_email'
                placeholder='Email'
                value={fromEmail}
                onChange={(e) => { setFromEmail(e.target.value); clearNotes() }}
              />
            </div>
            <textarea
              className={formError === 'empty' && !message.trim() ? 'contactInput contactArea contactInputBad' : 'contactInput contactArea'}
              name='message'
              placeholder='Message'
              value={message}
              onChange={(e) => { setMessage(e.target.value); clearNotes() }}
            ></textarea>

            <button className='contactSubmit' type='submit' disabled={sendState === 'sending'}>
              {sendState === 'sending' ? 'Sending...' : 'Submit'}
            </button>
            <p className={noteClass}>{note}</p>
          </form>

          <div className='contactFollow'>
            <h2 className='contactFollowTitle'>Follow Us</h2>
            <div className='contactSocials'>
              {socials.map((social) => {
                const Icon = social.icon
                return (
                  <div className='contactSocialItem' key={social.name}>
                    <Icon className='contactSocialIcon' aria-hidden='true' />
                    <a className='contactSocialLink' href={social.href} target='_blank' rel='noreferrer'>
                      {social.username}
                    </a>
                  </div>
                )
              })}
            </div>
          </div>
        </ReverseReveal>
      </div>
      <Footer/>
    </div>
  )
}

export default Contact