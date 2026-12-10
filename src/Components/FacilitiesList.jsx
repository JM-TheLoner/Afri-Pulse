import '../Stylesheets/FacilitiesList.css'
import Header from './Layout/Header'
import Footer from './Layout/Footer'
import DataContext from '../Context/DataContext'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useEffect, useContext, useState } from 'react'
import { FaLocationDot, FaClipboard, FaCity, FaMagnifyingGlass, FaCircleCheck, FaCircleXmark, FaClock, FaPhone, FaMapLocationDot, FaDroplet, FaChevronLeft, FaChevronRight, FaCube, FaHeart, FaEnvelope, FaCalendarDays, FaCalendarXmark } from 'react-icons/fa6'
import FacilDetailPaneImg from '../Assets/images/FacilDetailPaneImg.png'

const PAGE_SIZE = 10
const PENDING_KEY = 'pendingFacility'
const BOOKING_PATH = '/book'
const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const componentWord = (name) => name.split('_').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')

const todayText = () => {
  const d = new Date()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}
const todayNumber = () => (new Date().getDay() + 6) % 7 + 1

const isOpenToday = (facility) => {
  const open = Array.isArray(facility.openDays) && facility.openDays.includes(todayNumber())
  const closed = Array.isArray(facility.closedDates) && facility.closedDates.includes(todayText())
  return open && !closed
}

const TYPE_ORDER = ['A+', 'O+', 'A-', 'O-', 'B+', 'AB+', 'B-', 'AB-']

const groupBlood = (list) => {
  const groups = {}
  ;(Array.isArray(list) ? list : []).forEach((item) => {
    if (!groups[item.component]) groups[item.component] = []
    groups[item.component].push(`${item.group}${item.rh}`)
  })
  return Object.keys(groups).map((key) => [
    key,
    groups[key].sort((x, y) => TYPE_ORDER.indexOf(x) - TYPE_ORDER.indexOf(y))
  ])
}

const prettyDate = (text) => {
  const [y, m, d] = text.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

// ---------- The State and City dropdowns ----------
const SearchBar = ({ locations, state, city, onSearch }) => {

  const [pickedState, setPickedState] = useState(state)
  const [pickedCity, setPickedCity] = useState(city)

  // Follow the address when it changes (back button, a shared link)
  useEffect(() => {
    setPickedState(state)
    setPickedCity(city)
  }, [state, city])

  const place = locations.find((p) => p.state === pickedState)
  const cityList = place ? place.cities : []

  const handleState = (e) => {
    setPickedState(e.target.value)
    setPickedCity('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!pickedState) return
    onSearch(pickedState, pickedCity)
  }

  return (
    <form className='facilListSearch' onSubmit={handleSubmit}>
      <div className='facilListField'>
        <FaLocationDot className='facilListFieldIcon' />
        <select className='facilListSelect' value={pickedState} onChange={handleState} aria-label='State'>
          <option value=''>Select State</option>
          {locations.map((p) => (
            <option key={p.id} value={p.state}>{p.state}</option>
          ))}
        </select>
      </div>
      <div className='facilListField'>
        <FaCity className='facilListFieldIcon' />
        <select
          className='facilListSelect'
          value={pickedCity}
          onChange={(e) => setPickedCity(e.target.value)}
          disabled={!pickedState}
          aria-label='City'
        >
          <option value=''>{pickedState ? 'All cities' : 'Select City'}</option>
          {cityList.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </div>
      <button
        type='submit'
        className={pickedState ? 'facilListSearchBtn' : 'facilListSearchBtn facilListSearchBtnOff'}
        disabled={!pickedState}
      >
        <FaMagnifyingGlass className='facilListSearchBtnIcon' />
        Search
      </button>
    </form>
  )
}

// ---------- One facility in the list (public) ----------
const PublicCard = ({ facility, selected, onPick }) => {

  const open = isOpenToday(facility)

  return (
    <div
      role='button'
      tabIndex={0}
      className={selected ? 'facilListCard facilListCardOn' : 'facilListCard'}
      onClick={() => onPick(facility.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onPick(facility.id)
        }
      }}
    >
      <span className='facilListBadge'>
        <FaCircleCheck className='facilListBadgeIcon' />
        <p>Approved</p>
      </span>
      <div className='facilListCardBody'>
        <div className='facilListCardImg'>
          <h3 className='facilListCardName'>{facility.name}</h3>
          <p className='facilListCardPlace'>
            <FaLocationDot className='facilListCardPlaceIcon' />
            {facility.address}
          </p>
        </div>
        
        <div className='facilListCardRow'>
          <div className='facilListCardParts'>
            {(facility.componentsHandled || []).map((name) => (
              <span key={name} className='facilListPart'>
                <FaDroplet className='facilListPartIcon' />
                {componentWord(name)}
              </span>
            ))}
          </div>
          <div className='facilListOpen'>
            <FaClock className='facilListOpenIcon' />
            <div>
              <p className={open ? 'facilListOpenWord' : 'facilListOpenWord facilListOpenWordOff'}>
                {open ? 'Open Today' : 'Closed Today'}
              </p>
              {open && <p className='facilListOpenSub'>24/7</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const BloodRows = ({ list }) => {

  const rows = groupBlood(list)

  if (rows.length === 0) {
    return <p className='facilListPaneText'>Nothing listed right now.</p>
  }

  return rows.map(([key, types]) => (
    <div key={key} className={key === 'plasma' ? 'facilListBlood facilListBloodYellow' : key === 'white_cells' ? 'facilListBlood facilListBloodWhite' : key === 'platelets' ? 'facilListBlood facilListBloodWhite' : 'facilListBlood'}>
      <div className='facilListBloodName'>
        {componentWord(key)}
      </div>
      <div className='facilListBloodTypes'>
        {types.map((type) => (
          <span key={type} className='facilListBloodType'>{type.replace('-', '−')}</span>
        ))}
      </div>
    </div>
  ))
}

// ---------- The details of the chosen facility (public) ----------
const PublicPane = ({ facility, onRequest }) => {

  if (!facility) {
    return (
      <div className='facilListPane facilListPaneEmpty'>
        <img src={FacilDetailPaneImg} className='facilListPaneEmptyImg' alt='Empty Facility Details Display' />
        <h2 className='facilListPaneEmptyTitle'>Select a <span className='facilListRed'>Facility</span></h2>
        <p className='facilListPaneEmptyText'>Click on a facility from the list to view more details about it.</p>
      </div>
    )
  }

  const open = isOpenToday(facility)
  const openDays = facility.openDays || []
  const closedDates = facility.closedDates || []

  return (
    <div className='facilListPane'>
      <div className='facilListPaneScroll'>
        <div className='facilListPaneTop'>
          <h2 className='facilListPaneName'>{facility.name}</h2>
          <span className={open ? 'facilListStatus' : 'facilListStatus facilListStatusOff'}>
            {open ? <FaCircleCheck className='facilListStatusIcon' /> : <FaCircleXmark className='facilListStatusIcon' />}
            {open ? 'Open Today' : 'Closed Today'}
          </span>
        </div>

        <a href={facility.mapsUrl} className='facilListPaneAddress' target='_blank' rel='noopener noreferrer'>
          <FaLocationDot className='facilListPaneAddressIcon' />
          <span>{facility.address}, {facility.city}, {facility.state}</span>
        </a>

        <div className='facilListPaneBlock'>
          <h3 className='facilListPaneHeading'>
            <FaDroplet  className='facilListPaneHeadingIcon' />
            Supported Components
          </h3>
          <div className='facilListPaneChips'>
            {(facility.componentsHandled || []).map((name) => (
              <span key={name} className='facilListChip'>
                {componentWord(name)}
              </span>
            ))}
          </div>
        </div>

        <div className='facilListPaneBlock'>
          <h3 className='facilListPaneHeading'>
            <FaCube className='facilListPaneHeadingIcon facilListPaneHeadingBlue' />
            Available Stock
          </h3>
          <BloodRows list={facility.stockAvailable} />
        </div>

        <div className='facilListPaneBlock'>
          <h3 className='facilListPaneHeading'>
            <FaHeart className='facilListPaneHeadingIcon' />
            Donation Needs
          </h3>
          <BloodRows list={facility.donationNeeds} />
        </div>

        <div className='facilListPaneBlock facilListPaneContact'>
          {facility.email && (
            <div className='facilListContactItem'>
              <FaEnvelope className='facilListContactIcon' />
              <div className='facilListContactText'>
                <p className='facilListContactLabel'>Contact Email</p>
                <a href={`mailto:${facility.email}`} className='facilListContactValue'>{facility.email}</a>
              </div>
            </div>
          )}
          <div className='facilListContactItem'>
            <FaPhone className='facilListContactIcon' />
            <div className='facilListContactText'>
              <p className='facilListContactLabel'>Contact Phone</p>
              <a href={`tel:${facility.phone}`} className='facilListContactValue'>{facility.phone}</a>
            </div>
          </div>
        </div>

        <div className='facilListPaneBlock facilListPaneDays'>
          <div className='facilListDaysItem'>
            <FaCalendarDays className='facilListContactIcon' />
            <div className='facilListContactText'>
              <p className='facilListContactLabel'>Open Days</p>
              <div className='facilListDayRow'>
                {DAY_NAMES.map((day, index) => (
                  <span
                    key={day}
                    className={openDays.includes(index + 1) ? 'facilListDay facilListDayOn' : 'facilListDay'}
                  >
                    {day}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className='facilListDaysItem'>
            <FaCalendarXmark className='facilListContactIcon facilListContactIconRed' />
            <div className='facilListContactText'>
              <p className='facilListContactLabel'>Upcoming Closed Days</p>
              <p className='facilListContactValue'>
                {closedDates.length === 0 ? 'None coming up' : closedDates.map(prettyDate).join('  •  ')}
              </p>
            </div>
          </div>
        </div>

        <button type='button' className='facilListRequestBtn' onClick={() => onRequest(facility.id)}>
          <FaCalendarDays className='facilListRequestIcon' />
          Make a request
        </button>
      </div>
    </div>
  )
}

const FacilitiesList = ({ mode }) => {

  const { api, locations, loggedIn } = useContext(DataContext)
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const state = searchParams.get('state') || ''
  const city = searchParams.get('city') || ''
  const page = Math.max(1, parseInt(searchParams.get('page'), 10) || 1)

  const [facilities, setFacilities] = useState([])
  const [total, setTotal] = useState(0)
  const [status, setStatus] = useState('loading')
  const [selectedId, setSelectedId] = useState(null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    if (!state && city) {
        navigate('/', { replace: true })
    }
  }, [state, city]);

  // Load the list whenever the state, city or page in the address changes
  useEffect(() => {
    if (mode !== 'public' || !state) return
    let cancelled = false
    setStatus('loading')
    setSelectedId(null)
    const load = async () => {
      try {
        const params = { state, page, limit: PAGE_SIZE }
        if (city) params.city = city
        const res = await api.get('/facilities', { params })
        if (cancelled) return
        setFacilities(res.data.facilities || [])
        setTotal(res.data.total || 0)
        setStatus('done')
      } catch (err) {
        // Any error shows the nothing found message
        if (cancelled) return
        setFacilities([])
        setTotal(0)
        setStatus('done')
      }
    }
    load()
    return () => { cancelled = true }
  }, [mode, state, city, page, api])

  const handleSearch = (newState, newCity) => {
    const next = { state: newState }
    if (newCity) next.city = newCity
    setSearchParams(next)
  }

  const goToPage = (newPage) => {
    const next = { state }
    if (city) next.city = city
    if (newPage > 1) next.page = String(newPage)
    setSearchParams(next)
  }

  // Logged in: go straight to booking. Logged out: remember the facility, then log in.
  const handleRequest = (id) => {
    if (loggedIn) {
      navigate(`${BOOKING_PATH}?facility=${id}`)
      return
    }
    try {
      localStorage.setItem(PENDING_KEY, JSON.stringify({ id, savedAt: Date.now() }))
    } catch (err) {
      // Storage can be blocked. The person just chooses the facility again after logging in.
    }
    navigate('/login')
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const selected = facilities.find((f) => f.id === selectedId) || null

  // Admin mode is built in the next step
  if (mode !== 'public') {
    return (
      <div className='FacilList'>
        <Header />
        <div className='facilListSoon'>Admin facilities list is coming next.</div>
        <Footer />
      </div>
    )
  }

  const heading = (
    <div className='facilListBand'>
      <h1 className='facilListTitle'>Find a <span className='facilListRed'>Facility</span></h1>
      <SearchBar locations={locations} state={state} city={city} onSearch={handleSearch} />
    </div>
  )

  return (
    <div className='FacilList'>
      <Header />
      {heading}
      <div className='facilListBody'>
        {!state && (
          <p className='facilListMessage'>Pick a state above to see its approved facilities.</p>
        )}

        {state && status === 'loading' && total === 0 && (
          <p className='facilListMessage'>Loading facilities...</p>
        )}

        {state && status === 'done' && total === 0 && (
          <p className='facilListMessage'>
            No approved facilities found{city ? ` in ${city}, ${state}` : ` in ${state}`}. Try another place.
          </p>
        )}

        {state && total > 0 && (
          <div className={status === 'loading' ? 'facilListColumns facilListBusy' : 'facilListColumns'}>
            <div className='facilListListSide'>
              <p className='facilListCount'>
                Showing <span className='facilListRed'>{total}</span> approved {total === 1 ? 'facility' : 'facilities'}
              </p>
              <div className='facilListScroll'>
                {facilities.map((facility) => (
                  <PublicCard
                    key={facility.id}
                    facility={facility}
                    selected={facility.id === selectedId}
                    onPick={setSelectedId}
                  />
                ))}
              </div>
              {total > PAGE_SIZE && (
                <div className='facilListPages'>
                  <button
                    type='button'
                    className='facilListPageBtn'
                    onClick={() => goToPage(page - 1)}
                    disabled={page <= 1}
                    aria-label='Previous page'
                  >
                    <FaChevronLeft />
                  </button>
                  <span className='facilListPageText'>Page {page} of {totalPages}</span>
                  <button
                    type='button'
                    className='facilListPageBtn'
                    onClick={() => goToPage(page + 1)}
                    disabled={page >= totalPages}
                    aria-label='Next page'
                  >
                    <FaChevronRight />
                  </button>
                </div>
              )}
            </div>

            <div className='facilListPaneSide'>
              <PublicPane facility={selected} onRequest={handleRequest} />
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  )
}

export default FacilitiesList