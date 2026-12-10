import '../Stylesheets/Lost.css'
import Header from './Layout/Header'
import Footer from './Layout/Footer'
import Reveal from './Effects/Reveal'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FaArrowLeft } from 'react-icons/fa6'
import lostImg from '../Assets/images/lostImg.png'

const Lost = () => {

  useEffect(()=>{
    window.scrollTo(0,0)
 }, [])

  return (
    <main className='NotFound'>
      <Header/>
      <Reveal className='notFoundContent'>
        <img src={lostImg} className='notFoundDrop' alt='' />
        <div className='notFoundGlow'></div>
        <h1 className='notFoundNumber'>404</h1>
        <h2 className='notFoundTitle'>Page <span className='notFoundRed'>Not</span> Found</h2>
        <p className='notFoundText'>
          The page you're looking for doesn't exist, has been moved, or may have been removed.
        </p>
        <Link to='/' className='notFoundButton'>
          <FaArrowLeft className='notFoundButtonIcon' />
          Go Back Home
        </Link>
      </Reveal>
      <Footer/>
    </main>
  )
}

export default Lost