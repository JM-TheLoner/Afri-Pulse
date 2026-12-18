import '../Stylesheets/Register.css'
import DataContext from '../Context/DataContext'
import Header from './Layout/Header'
import Footer from './Layout/Footer'
import { AuthContainer, AuthField, AuthSelect, AuthCheckbox, AuthChecks, AuthRow, AuthButton, AuthButtonRow, AuthNote} from './Layout/AuthComponents'
import { useState, useContext, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FaUser, FaEnvelope, FaLock, FaPhone, FaLocationDot, FaMapLocationDot, FaHospital, FaCircleCheck } from 'react-icons/fa6'
import afripulse_privacy_terms from '../Assets/documents/afripulse-privacy-terms.pdf'

const MAX_PASSWORD_BYTES = 72
const passwordTooLong = (password) => new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES
const TOO_LONG_MESSAGE = `Password is too long`

// The blood components a facility can handle (the value is what the backend expects)
const componentOptions = [
  { value: 'whole_blood', label: 'Whole Blood' },
  { value: 'red_cells', label: 'Red Blood Cells' },
  { value: 'white_cells', label: 'White Blood Cells' },
  { value: 'platelets', label: 'Platelets' },
  { value: 'plasma', label: 'Plasma' },
]

// The steps: 1 choose the account, 2 account details, 3 more details, 4 done
const TOTAL_STEPS = 4

// Simple checks
const emailLooksRight = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
const phoneLooksRight = (phone) => /^[0-9+()\-\s]{7,20}$/.test(phone)

const emptyForm = {
  name: '',
  email: '',
  password: '',
  confirm: '',
  phone: '',
  state: '',
  city: '',
  address: '',
  components: [],
  agree: false,
}

// The thin bars on top of the box. Bars up to the current step are green.
const Bars = ({ step }) => {
  return (
    <div className='registerBars'>
      {Array.from({ length: TOTAL_STEPS }, (_, index) => (
        <span className='registerBar' key={index}>
          <span className={index < step ? 'registerBarFill registerBarFilled' : 'registerBarFill'}></span>
        </span>
      ))}
    </div>
  )
}

const Register = () => {
  const [direction, setdirection] = useState('')

  const { api, locations = [], authChecked, loggedIn } = useContext(DataContext)
  const navigate = useNavigate()

  const [step, setstep] = useState(1)
  // 'user' (individual) or 'facility'
  const [accountType, setaccountType] = useState('')
  const [form, setform] = useState(emptyForm)
  // errors holds one message for each box that has a problem
  const [errors, seterrors] = useState({})
  const [note, setnote] = useState('')
  const [loading, setloading] = useState(false)

  const isFacility = accountType === 'facility'

  // Someone who is already logged in has no reason to be here
  useEffect(() => {
    if (authChecked && loggedIn) navigate('/', { replace: true })
  }, [authChecked, loggedIn, navigate])

  // Typing in a box clears that box's error
  const change = (field) => (e) => {
    setform({ ...form, [field]: e.target.value })
    seterrors({ ...errors, [field]: '' })
    setnote('')
  }

  // Picking a state empties the city
  const changeState = (e) => {
    setform({ ...form, state: e.target.value, city: '' })
    seterrors({ ...errors, state: '', city: '' })
    setnote('')
  }

  const toggleComponent = (value) => {
    const has = form.components.includes(value)
    setform({
      ...form,
      components: has ? form.components.filter((item) => item !== value) : [...form.components, value],
    })
    seterrors({ ...errors, components: '' })
    setnote('')
  }

  const chooseType = (type) => {
    setaccountType(type)
    seterrors({})
    setnote('')
    setdirection('forward')
    setstep(2)
  }

  const goBack = () => {
    seterrors({})
    setnote('')
    setdirection('back')
    setstep(step - 1)
  }

  // Step 2: name, email and passwords
  const checkStepTwo = () => {
    const found = {}
    const name = form.name.trim()
    if (name.length < 2) found.name = 'Enter your full name'
    if (!form.email.trim()) found.email = 'Enter your email'
    else if (!emailLooksRight(form.email.trim())) found.email = 'Enter a valid email'
    if (form.password.length < 8) found.password = 'Use at least 8 characters'
    else if (passwordTooLong(form.password)) found.password = TOO_LONG_MESSAGE
    if (!form.confirm) found.confirm = 'Confirm your password'
    else if (form.confirm !== form.password) found.confirm = 'The passwords do not match'
    return found
  }

  const nextFromTwo = (e) => {
    e.preventDefault()
    const found = checkStepTwo()
    seterrors(found)
    if (Object.keys(found).length === 0) {
      setdirection('forward')
      setstep(3)
    }
  }

  // Step 3: phone, place and (for facilities) address and components
  const checkStepThree = () => {
    const found = {}
    const phone = form.phone.trim()
    if (isFacility && !phone) found.phone = 'Enter your phone number'
    else if (phone && !phoneLooksRight(phone)) found.phone = 'Enter a valid phone number'
    if (isFacility) {
      if (!form.state) found.state = 'Choose a state'
      if (!form.city) found.city = 'Choose a city'
      const address = form.address.trim()
      if (address.length < 5) found.address = 'Enter the full address'
      if (form.components.length === 0) found.components = 'Choose at least one'
    }
      if (!form.agree && Object.keys(found).length === 0) found.agree = 'You need to agree to continue'
      return found
  }

  // Sends everything to the backend
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return

    const found = checkStepThree()
    seterrors(found)
    if (Object.keys(found).length > 0) return

    // Only boxes that were filled go to the backend (a person's phone, state and city are optional)
    const body = { name: form.name.trim(), email: form.email.trim(), password: form.password }
    if (form.phone.trim()) body.phone = form.phone.trim()
    if (form.state) body.state = form.state
    if (form.city) body.city = form.city
    if (isFacility) {
      body.address = form.address.trim()
      body.componentsHandled = form.components
    }

    setnote('')
    setloading(true)
    try {
      await api.post(isFacility ? '/register/facility' : '/register/user', body)
      setstep(4)
    } catch (err) {
      const status = err.response ? err.response.status : 0
      if (status === 409) {
        // The email is already used: back to step 2 with the message on the email box
        seterrors({ email: 'This email is already in use. Try another one, or log in.' })
        setdirection('back') 
        setstep(2)
      } else if (status === 400) {
        // The backend named the boxes it did not like
        const details = (err.response.data && err.response.data.details) || []
        const fromBackend = {}
        let goTo = 3
        details.forEach((detail) => {
          const field = detail.field === 'componentsHandled' ? 'components' : detail.field
          if (!fromBackend[field]) fromBackend[field] = detail.message
          if (['name', 'email', 'password'].includes(field)) goTo = 2
        })
        seterrors(fromBackend)
        setnote(details.length === 0 ? 'Please check your details and try again.' : '')
        setdirection('back') 
        setstep(goTo)
      } else if (status === 429) {
        setnote('Too many attempts. Please try again later.')
      } else {
        setnote('Something went wrong. Check your internet connection and try again.')
      }
    }
    setloading(false)
  }

  const states = locations.map((item) => item.state)
  const chosenState = locations.find((item) => item.state === form.state)
  const cities = chosenState ? chosenState.cities : []

  const subtitles = {
    1: 'Choose the type of account you need',
    2: 'Enter your account details',
    3: isFacility ? 'Tell us about your facility' : 'A few more details',
  }
  
  useEffect(()=>{
    window.scrollTo(0,0)
 }, [])


  // Step 4: done
  if (step === 4) {
    return (
      <div className='registerPage'>
        <Header/>
        <AuthContainer top={<Bars step={step} />}>
          <div className='registerDone'>
            <FaCircleCheck className='registerDoneIcon' />
            {isFacility && (
              <p className='registerDoneText'>Your facility will appear to the public once our team approves it.</p>
            )}
            <Link className='registerDoneLink' to='/login'>Go to login</Link>
          </div>
        </AuthContainer>
      <Footer/>
    </div>
    )
  }
  return (
    <div className='registerPage'>
      <Header/>
      <AuthContainer
        title='Create an account'
        subtitle={subtitles[step]}
        top={<Bars step={step} />}
        footer={<>Already have an account? <Link to='/login'>Login</Link></>}
      >
        <div className={direction === 'forward' ? 'registerStep registerStepForward' : 'registerStep'} key={step}>
          {/* Step 1: choose the account */}
          {step === 1 && (
            <div className='registerChoices'>
              <button className='registerChoice' type='button' onClick={() => chooseType('user')}>
                <span className='registerChoiceIcon'><FaUser /></span>
                <span className='registerChoiceText'>
                  <span className='registerChoiceTitle'>Individual</span>
                  <span className='registerChoiceInfo'>Request blood or donate</span>
                </span>
              </button>
              <button className='registerChoice' type='button' onClick={() => chooseType('facility')}>
                <span className='registerChoiceIcon'><FaHospital /></span>
                <span className='registerChoiceText'>
                  <span className='registerChoiceTitle'>Healthcare Facility</span>
                  <span className='registerChoiceInfo'>Share your blood availability and needs</span>
                </span>
              </button>
            </div>
          )}

          {/* Step 2: account details */}
          {step === 2 && (
            <form onSubmit={nextFromTwo} noValidate>
              <AuthField
                label={isFacility ? 'Facility name' : 'Full name'}
                icon={<FaUser />}
                name='name'
                value={form.name}
                onChange={change('name')}
                error={errors.name}
                autoComplete='name'
              />
              <AuthField
                label='Email'
                icon={<FaEnvelope />}
                type='email'
                name='email'
                value={form.email}
                onChange={change('email')}
                error={errors.email}
                autoComplete='email'
              />
              <AuthField
                label='Password'
                icon={<FaLock />}
                type='password'
                name='password'
                value={form.password}
                onChange={change('password')}
                error={errors.password}
                autoComplete='new-password'
              />
              <p className='registerHint'>At least 8 characters</p>
              <AuthField
                label='Confirm password'
                icon={<FaLock />}
                type='password'
                name='confirm'
                value={form.confirm}
                onChange={change('confirm')}
                error={errors.confirm}
                autoComplete='new-password'
              />
              <AuthButtonRow>
                <AuthButton type='button' text='Back' variant='ghost' onClick={goBack} />
                <AuthButton text='Next' />
              </AuthButtonRow>
              <AuthNote text={note} />
            </form>
          )}

          {/* Step 3: more details */}
          {step === 3 && (
            <form onSubmit={handleSubmit} noValidate>
              <AuthField
                label='Phone number'
                icon={<FaPhone />}
                type='tel'
                name='phone'
                value={form.phone}
                onChange={change('phone')}
                error={errors.phone}
                autoComplete='tel'
              />
              <AuthRow>
                <AuthSelect
                  label='State'
                  icon={<FaLocationDot />}
                  name='state'
                  value={form.state}
                  onChange={changeState}
                  options={states}
                  error={errors.state}
                />
                <AuthSelect
                  label='City'
                  icon={<FaLocationDot />}
                  name='city'
                  value={form.city}
                  onChange={change('city')}
                  options={cities}
                  error={errors.city}
                  disabled={!form.state}
                />
              </AuthRow>

              {isFacility && (
                <>
                  <AuthField
                    label='Address'
                    icon={<FaMapLocationDot />}
                    name='address'
                    value={form.address}
                    onChange={change('address')}
                    error={errors.address}
                    autoComplete='street-address'
                  />
                  <AuthChecks label='Which blood components do you handle?' error={errors.components}>
                    {componentOptions.map((option) => (
                      <AuthCheckbox
                        key={option.value}
                        name={option.value}
                        checked={form.components.includes(option.value)}
                        onChange={() => toggleComponent(option.value)}
                      >
                        {option.label}
                      </AuthCheckbox>
                    ))}
                  </AuthChecks>
                </>
              )}

              <AuthCheckbox
                name='agree'
                checked={form.agree}
                onChange={() => {
                  setform({ ...form, agree: !form.agree })
                  seterrors({ ...errors, agree: '' })
                }}
                error={errors.agree}
              >
                {/* privacy policy and terms PDF address goes here */}
                I agree to the <a href={afripulse_privacy_terms} target='_blank' rel='noreferrer'>Privacy Policy and Terms</a>
              </AuthCheckbox>

              <AuthButtonRow>
                <AuthButton type='button' text='Back' variant='ghost' onClick={goBack} />
                <AuthButton text='Create account' loading={loading} loadingText='Creating...' />
              </AuthButtonRow>
              <AuthNote text={note} />
            </form>
          )}
        </div>
      </AuthContainer>
      <Footer/>
    </div>
  )
}

export default Register