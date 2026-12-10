import '../Stylesheets/Home.css'
import Header from './Layout/Header'
import Footer from './Layout/Footer'
import Reveal from './Effects/Reveal'
import ReverseReveal from './Effects/ReverseReveal'
import DataContext from '../Context/DataContext'
import { Link, useNavigate } from 'react-router-dom'
import { Fragment, useContext, useEffect, useState } from 'react'
import { FaDroplet, FaUsers, FaCity, FaRegHospital, FaLocationDot, FaHandHoldingHeart, FaPeopleGroup, FaArrowRight, FaMagnifyingGlass, FaUser, FaRegCalendarCheck   , FaBriefcaseMedical, FaRegHeart } from 'react-icons/fa6'
import { MdOutlineWaterDrop } from "react-icons/md";
import homeImgWide from '../Assets/images/homeImgWide.png'
import homeImgSlim from '../Assets/images/homeImgSlim.png'
import homeFacilImg from '../Assets/images/homeFacilImg.png'
import homeFacilBg from '../Assets/images/homeFacilBg.png'


const Home = () => {

  const { api, locations } = useContext(DataContext)
  const navigate = useNavigate()

  // Section two: the numbers come from GET /stats/public
  const [stats, setStats] = useState(null)
  const [statsStatus, setStatsStatus] = useState('loading')

  // Section four: the State and City dropdowns
  const [state, setState] = useState('')
  const [city, setCity] = useState('')

  useEffect(() => {
    let cancelled = false
    const loadStats = async () => {
      try {
        const res = await api.get('/stats/public')
        if (cancelled) return
        setStats(res.data.stats)
        setStatsStatus('done')
      } catch (err) {
        if (cancelled) return
        setStatsStatus('failed')
      }
    }
    loadStats()
    return () => { cancelled = true }
  }, [api])

  // Shows the return while loading or if the numbers could not be loaded
  const showNumber = (value) => {
    if (statsStatus !== 'done' || typeof value !== 'number') return '0'
    return value.toLocaleString('en-US')
  }

  const statItems = [
    { word: 'Donations Completed', value: stats?.donationsCompleted, Icon: MdOutlineWaterDrop },
    { word: 'Requests Completed', value: stats?.requestsCompleted, Icon: FaUsers },
    { word: 'Approved Facilities', value: stats?.facilities, Icon: FaRegHospital },
    { word: 'States Covered', value: stats?.states, Icon: FaLocationDot }
  ]

  const infoCards = [
    {
      title: 'Why Give Blood?',
      text: 'Every second, someone somewhere needs a blood transfusion, whether it is a mother, a child, or a victim of an accident.',
      Icon: FaDroplet,
      link: ''   // add the external link for this card here
    },
    {
      title: 'Why Donations Help',
      text: 'Donating blood can save lives, support communities and give hope to those in critical need.',
      Icon: FaHandHoldingHeart,
      link: ''   // add the external link for this card here
    },
    {
      title: 'Not Just for Donors',
      text: 'AfriPulse also helps people who need blood find it, whether for surgery, illness or emergencies.',
      Icon: FaPeopleGroup,
      link: ''   // add the external link for this card here
    }
  ]

  const steps = [
    { word: 'Registration', text: 'Create an account in minutes.', Icon: FaUser },
    { word: 'Make a Request', text: 'Donate or request blood with ease.', Icon: FaRegCalendarCheck    },
    { word: 'Collect or Donate', text: 'Visit the facility or receive the blood.', Icon: FaBriefcaseMedical },
    { word: 'Self-Care', text: 'Follow our tips for a safe and healthy experience.', Icon: FaRegHeart }
  ]

  // City stays empty and greyed out until a state is picked
  const picked = locations.find((place) => place.state === state)
  const cityList = picked ? picked.cities : []

  const handleState = (e) => {
    setState(e.target.value)
    setCity('')
  }

  // Sends the person to the public facilities page with the place in the address
  const handleSearch = (e) => {
    e.preventDefault()
    if (!state) return
    const params = new URLSearchParams({ state })
    if (city) params.set('city', city)
    navigate(`/facilities/public?${params.toString()}`)
  }

  useEffect(()=>{
    window.scrollTo(0,0)
 }, [])

  return (
    <div className='Home'>
      <Header />
  {/* Section one: hero */}
      <Reveal className='homeSectionOne'>
        <picture className='homeSectionOneImage'>
          {/* hero photo for phones (portrait) */}
          <source media='(max-width: 749.98px)' srcSet={homeImgSlim} />
          {/* hero photo for computers and tablets (wide) */}
          <img src={homeImgWide} className='homeSectionOneImg' alt='A smiling blood donor' />
        </picture>
        <div className='homeSectionOneOverlay'></div>
        <div className='homeSectionOneText'>
          <h1 className='homeSectionOneTitle'>
            Connecting people to the <span className='homeSectionOneRed'>blood</span> they need
          </h1>
          <p className='homeSectionOneParagraph'>
            AfriPulse helps people find facilities with available blood and connects willing donors with facilities that need them.
          </p>
          <div className='homeSectionOneLine'></div>
        </div>
      </Reveal>

      {/* Section two: statistics */}
      <ReverseReveal className='homeSectionTwo'>
        <div className='homeSectionTwoInner'>
          {statItems.map(({ word, value, Icon }) => (
            <div key={word} className='homeSectionTwoStat'>
              <Icon className='homeSectionTwoIcon' />
              <div className='homeSectionTwoStatText'>
                {/* <p className='homeSectionTwoNumber number-animation animate--50'>{showNumber(value)}</p> */}
                
                <p   
                  key={Math.round(showNumber(value))}
                  className="homeSectionTwoNumber number-animation"
                  aria-label={Math.round(showNumber(value))}
                  style={{ "--target": Math.round(showNumber(value)) }}
                />
                <p className='homeSectionTwoWord'>{word}</p>
              </div>
            </div>
          ))}
        </div>
      </ReverseReveal>

      {/* Section three: information cards */}
      <Reveal className='homeSectionThree'>
        <div className='homeSectionThreeInner'>
          {infoCards.map(({ title, text, Icon, link }) => (
            <div key={title} className='homeSectionThreeCard'>
              <Icon className='homeSectionThreeIcon' />
              <h2 className='homeSectionThreeTitle'>{title}</h2>
              <p className='homeSectionThreeText'>{text}</p>
              <a href={link} className='homeSectionThreeLink' target='_blank' rel='noopener noreferrer'>
                Learn more <FaArrowRight className='homeSectionThreeArrow' />
              </a>
            </div>
          ))}
        </div>
      </Reveal>

      {/* Section four: find a facility */}
      <ReverseReveal className='homeSectionFour'>
        <img src={homeFacilBg} className='homeSectionFourBackground' alt='Facility search background' />
        <div className='homeSectionFourInner'>
          <div className='homeSectionFourHeading'>
            <h2 className='homeSectionFourTitle'>
              Find a facility <span className='homeSectionFourRed'>near you</span>
            </h2>
            <p className='homeSectionFourParagraph'>Discover approved facilities.</p>
          </div>

          <form className='homeSectionFourForm' onSubmit={handleSearch}>
            <div className='homeSectionFourSelects'>
              <div className='homeSectionFourField'>
                <FaLocationDot className='homeSectionFourFieldIcon' />
                <select
                  className='homeSectionFourSelect'
                  value={state}
                  onChange={handleState}
                  aria-label='State'
                >
                  <option value=''>Select State</option>
                  {locations.map((place) => (
                    <option key={place.id} value={place.state}>{place.state}</option>
                  ))}
                </select>
              </div>
              <div className='homeSectionFourField'>
                <FaCity className='homeSectionFourFieldIcon' />
                <select
                  className='homeSectionFourSelect'
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  disabled={!state}
                  aria-label='City'
                >
                  <option value=''>{state ? 'All cities' : 'Select City'}</option>
                  {cityList.map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type='submit'
              className={state ? 'homeSectionFourButton' : 'homeSectionFourButton homeSectionFourButtonOff'}
              disabled={!state}
            >
              <FaMagnifyingGlass className='homeSectionFourButtonIcon' />
              Search Facilities
            </button>
          </form>
          <img src={homeFacilImg} className='homeSectionFourMap' alt='Map of Nigeria' />
        </div>
      </ReverseReveal>

      {/* Section five: request process */}
      <Reveal className='homeSectionFive'>
        <div className='homeSectionFiveInner'>
          <h2 className='homeSectionFiveTitle'>Request Process</h2>
          <p className='homeSectionFiveParagraph'>Get the blood you need, or help others, in just a few steps.</p>
          <div className='homeSectionFiveSteps'>
            {steps.map(({ word, text, Icon }, index) => (
              <Fragment key={word}>
                <div className='homeSectionFiveCard'>
                  <span className='homeSectionFiveNumber'>{index + 1}</span>
                  <Icon className='homeSectionFiveIcon' />
                  <div className='homeSectionFiveCardText'>
                    <h3 className='homeSectionFiveWord'>{word}</h3>
                    <p className='homeSectionFiveText'>{text}</p>
                  </div>
                </div>
                {index < steps.length - 1 && (
                  <span className='homeSectionFiveArrow'>&gt;</span>
                )}
              </Fragment>
            ))}
          </div>
        </div>
      </Reveal>

      {/* Section six: FAQ banner */}
      <ReverseReveal className='homeSectionSix'>
        <div className='homeSectionSixInner'>
          <FaDroplet className='homeSectionSixIcon' />
          <p className='homeSectionSixFact'>Over 1.5 million people in Nigeria are in need of blood each year.</p>
          <p className='homeSectionSixMessage'>Together, we can build a safer, healthier Nigeria.</p>
          <Link to='/faq' className='homeSectionSixButton'>
            Find out more <FaArrowRight className='homeSectionSixArrow' />
          </Link>
        </div>
      </ReverseReveal>
      <Footer />
    </div>
  )
}

export default Home