import '../Stylesheets/About.css'
import Header from './Layout/Header'
import Footer from './Layout/Footer'
import Reveal from './Effects/Reveal'
import ReverseReveal from './Effects/ReverseReveal'
import { Link } from 'react-router-dom'
import { FaShieldHalved, FaListCheck, FaHandshake } from 'react-icons/fa6'
import aboutImg from '../Assets/images/aboutPageImg.png'

// Section four cards (change an icon by swapping the react-icons name)
const trustCards = [
  {
    id: 'approved',
    icon: FaShieldHalved,
    label: 'APPROVED FACILITIES',
    heading: 'A Review Before Public Access',
    text: 'Every facility must be reviewed and approved by the AfriPulse admin team before it can appear in public facility searches.',
  },
  {
    id: 'clear',
    icon: FaListCheck,
    label: 'CLEAR FACILITY INFORMATION',
    heading: 'Know What Facilities Indicate',
    text: 'Facilities provide information about the blood components they handle, available stock and donation needs, helping people identify places that may suit their requirements.',
  },
  {
    id: 'responsible',
    icon: FaHandshake,
    label: 'RESPONSIBLE COORDINATION',
    heading: 'Connecting, Not Replacing Medical Care',
    text: 'AfriPulse facilitates connections between individuals and healthcare facilities. Medical assessments, blood screening and transfusions remain the responsibility of qualified healthcare professionals.',
  },
]

// Section five options (each one is its own card)
const options = [
  {
    id: 'find',
    heading: 'Looking for Blood or Ready to Donate?',
    text: "Whether you need blood for yourself or someone else, or you're willing to donate, find healthcare facilities that may be able to meet your requirements.",
    linkText: 'Find a Facility',
    to: '/facilities/public',
  },
  {
    id: 'register',
    heading: 'Bring Your Facility to AfriPulse.',
    text: 'Are you part of a healthcare facility? Join the AfriPulse network to share your blood availability and donation needs, and connect with people looking for blood services.',
    linkText: 'Register Your Facility',
    to: '/register',
  },
  {
    id: 'contact',
    heading: 'Have Something to Ask?',
    text: "Have a question, need assistance, or want to learn more about AfriPulse? We'd love to hear from you. Get in touch with our team.",
    linkText: 'Contact Us',
    to: '/contact',
  },
]

const About = () => {
  return (
    <div className='About'>
      <Header/>
      {/* Section one: introduction */}
      <Reveal className='aboutSectionOne'>
        <div className='aboutInner aboutOneGrid'>
          <div className='aboutOneLeft'>
            <div className='aboutEyebrowRow'>
              <span className='aboutEyebrowLine'></span>
              <span className='aboutEyebrow'>ABOUT AFRIPULSE</span>
            </div>
            <h1 className='aboutHeroTitle'>
              Connecting People to the <span className='aboutAccent'>Blood</span> They Need.
            </h1>
          </div>
          <p className='aboutOneText aboutOneDesc'>
            Finding blood when it&apos;s needed can be challenging. Knowing where to turn, which healthcare facilities may have the required blood type, and how to coordinate the process can add uncertainty to an already difficult situation. Similarly, people who are willing to donate blood may not always know where their donations are needed or which facilities are looking for their blood type.
            <br/>AfriPulse is a blood request and donation coordination platform created to make these connections easier. We bring individuals and healthcare facilities together, helping people discover suitable facilities when they need blood and helping willing donors find places where their donations may be needed. Through AfriPulse, individuals can explore facilities based on their location, availability and their needs.
          </p>
        </div>
      </Reveal>

      {/* Section two: the problem and the solution */}
      <ReverseReveal className='aboutSectionTwo'>
        <div className='aboutInner'>
          <h2 className='aboutCenterTitle'>
            Bridging the Gap.
          </h2>
          <div className='aboutTwoGrid'>
            <div className='aboutCard aboutCardProblem aboutCardSlimView1'>
              <p className='aboutLabel aboutLabelProblem'>THE PROBLEM</p>
              <h3 className='aboutCardHeading'>Finding Blood Shouldn&apos;t Be So Difficult.</h3>
              <p className='aboutCardText'>
                When someone needs blood, finding a suitable facility can be challenging. People may struggle to identify places with the required blood type, while willing donors may not know where their donations are needed.
                <br/>
                Without accessible facility information, connecting these needs with the right places can become more complicated than it should be.
              </p>
            </div>
            <div className='aboutCard aboutCardSolution aboutCardSlimView2'>
              <p className='aboutLabel aboutLabelSolution'>THE SOLUTION</p>
              <h3 className='aboutCardHeading'>Making the Right Connections Easier.</h3>
              <p className='aboutCardText'>
                AfriPulse helps bring people and healthcare facilities closer together. Individuals can discover facilities that indicate availability of the blood they need, while willing donors can find facilities looking for their blood type.
                <br/>
                By giving facilities a way to communicate their availability and donation needs, we make it easier for people to identify suitable places and coordinate their next steps.
              </p>
            </div>
          </div>
        </div>
      </ReverseReveal>

      {/* Section three: vision and mission */}
      <Reveal className='aboutSectionThree'>
        <div className='aboutInner aboutThreeGrid'>
          <div className='aboutThreeText'>
            <div className='aboutThreeCard'>
              <p className='aboutLabel'>OUR VISION</p>
              <h3 className='aboutBlockHeading'>A Future Where Blood Access Is More Connected.</h3>
              <p className='aboutBlockText'>
                A future where finding blood and opportunities to donate are simpler and more accessible. Where individuals and healthcare facilities are better connected, and people can find the right places to turn when blood is needed. A future where fewer people are left uncertain about where to seek help or where they can make a difference.
              </p>
            </div>
            <div className='aboutThreeCard1'>
              <p className='aboutLabel'>OUR MISSION</p>
              <h3 className='aboutBlockHeading'>Making Every Connection Count.</h3>
              <p className='aboutBlockText'>
                To make blood requests and voluntary donations easier to coordinate by connecting individuals with healthcare facilities. We aim to simplify access to reliable facility information and help willing donors find places where their donations are needed. Through these connections, we hope to make finding blood and opportunities to donate less complicated.
              </p>
            </div>
          </div>

          {/* image goes here (hidden on phones) */}
          <div className='aboutThreeImageBox'>
            <img className='aboutThreeImage' src={aboutImg} alt='Afripulse About Image' />
          </div>
        </div>
      </Reveal>

      {/* Section four: trust and safety */}
      <ReverseReveal className='aboutSectionFour'>
        <div className='aboutInner'>
          <h2 className='aboutLeftTitle'>
            Connections You Can Approach With <span className='aboutAccent'>Confidence.</span>
          </h2>
          <p className='aboutIntro'>
            We believe that useful connections start with reliable information and responsible coordination. That&apos;s why we place importance on facility approval, clear information and the role of qualified healthcare professionals.
          </p>
          <div className='aboutCardsGridFour'>
            {trustCards.map((card) => {
              const Icon = card.icon
              return (
                <div className='aboutCardFour aboutFourCard' key={card.id}>
                  <span className='aboutIconCircle'>
                    <Icon className='aboutIcon' aria-hidden='true' />
                  </span>
                  <p className='aboutLabel'>{card.label}</p>
                  <h3 className='aboutCardHeading'>{card.heading}</h3>
                  <p className='aboutCardText'>{card.text}</p>
                </div>
              )
            })}
          </div>
        </div>
      </ReverseReveal>

      {/* Section five: get involved */}
      <Reveal className='aboutSectionFive'>
        <div className='aboutInner'>
          <h2 className='aboutCenterTitle'>
            Be Part of the <span className='aboutAccent'>Connection.</span>
          </h2>
          <p className='aboutIntro aboutIntroCenter'>
            Every connection matters. Whether you&apos;re looking to access blood services, interested in joining our network of healthcare facilities, or simply have something to ask, there&apos;s a place for you at AfriPulse. Take the next step and be part of the connection.
          </p>
          <div className='aboutCardsGrid'>
            {options.map((option) => {
              return (
                <div className='aboutCard aboutFiveCard' key={option.id}>
                  <h3 className='aboutCardHeading'>{option.heading}</h3>
                  <p className='aboutCardText'>{option.text}</p>
                  <Link className='aboutLink' to={option.to}>{option.linkText} <span className='aboutLinkArrow'>&#x2192;</span></Link>
                </div>
              )
            })}
          </div>
        </div>
      </Reveal>
      <Footer/>
    </div>
  )
}

export default About