import { useState, useContext, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { FaChevronRight, FaFilePdf } from 'react-icons/fa6'
import DataContext from '../../Context/DataContext'
import ListStates from './ListStates'
import ListPager from './ListPager'
import ExportModal from './ExportModal'
import { PAGE_SIZE, componentLabel, formatDay, fetchAllPages } from './accountHelpers'
import '../../Stylesheets/AccountComponents.css'

// A booking page is at this address plus the booking number
const BOOKING_PAGE = '/booking'

// The two lists a facility can look at (an individual only has "made")
const kinds = {
  received: { path: '/bookings/incoming', name: 'Received', empty: 'No bookings have been made at your facility yet.' },
  made: { path: '/bookings', name: 'Made by us', empty: 'You have not made any bookings yet.' },
}

const typeWord = (type) => (type === 'donate' ? 'Donation' : 'Request')

// "2 pending, 1 cancelled" for one booking (a booking can have several people, each with their own status)
const statusCounts = (people) => {
  const counts = { pending: 0, completed: 0, cancelled: 0 }
  people.forEach((person) => {
    if (counts[person.status] !== undefined) counts[person.status] += 1
  })
  return counts
}

// Who the booking is with: the facility, or (for a facility looking at bookings made at it) the booker
const otherSide = (booking, kind) => {
  if (kind === 'received') {
    if (booking.yourRole === 'both') return 'Booked by your own facility'
    if (booking.booker && booking.booker.name) return `Booked by ${booking.booker.name}`
    return 'Booked by an account that no longer exists'
  }
  return booking.facility && booking.facility.name ? `At ${booking.facility.name}` : 'At a facility that no longer exists'
}

// One booking in the list. The whole row is a link to the booking page.
const BookingRow = ({ booking, kind }) => {
  const counts = statusCounts(booking.people)
  return (
    <Link className='accountRow accountRowLink' to={`${BOOKING_PAGE}/${booking.reference}`}>
      <div className='accountRowMainFlex'>
        <div>
          <p className='accountRowTop'>
            <strong>{booking.reference}</strong>
            <span className='accountRowType'>{typeWord(booking.type)}</span>
            <span className='accountRowDate'>{formatDay(booking.date)}</span>
          </p>
          <p className='accountRowText'>{otherSide(booking, kind)}</p>
          <p className='accountRowText accountRowMuted'>
            {booking.people
              .map((person) => `${person.name} (${componentLabel(person.component)}, ${person.group}${person.rh})`)
              .join('; ')}
          </p>
        </div>
        <div>
          <p className='accountRowStatuses'>
            {counts.pending > 0 && <span className='accountStatus accountStatusPending'>{counts.pending} pending</span>}
            {counts.completed > 0 && <span className='accountStatus accountStatusCompleted'>{counts.completed} completed</span>}
            {counts.cancelled > 0 && <span className='accountStatus accountStatusCancelled'>{counts.cancelled} cancelled</span>}
          </p>
        </div>
      </div>
      <FaChevronRight className='accountRowArrow' />
    </Link>
  )
}

// What gets printed for one booking
const SheetBooking = ({ booking, kind }) => (
  <div className='accountSheetItem'>
    <p className='accountSheetLine'>
      <strong>{booking.reference}</strong> - {typeWord(booking.type)} - {formatDay(booking.date)}
    </p>
    <p className='accountSheetLine'>{otherSide(booking, kind)}</p>
    {booking.facility && booking.facility.name && (
      <p className='accountSheetLine'>
        {booking.facility.name}, {booking.facility.address}, {booking.facility.city}, {booking.facility.state}
        {booking.facility.phone ? ` (${booking.facility.phone})` : ''}
      </p>
    )}
    <ul className='accountSheetPeople'>
      {booking.people.map((person) => (
        <li key={person.bookingId}>
          {person.name}: {componentLabel(person.component)}, {person.group}{person.rh}, {person.status}
          {person.note ? ` (reason: ${person.note})` : ''}
        </li>
      ))}
    </ul>
  </div>
)

// The request history option: the bookings made by this account, and for a facility also the ones received.
// Each row opens that booking's page.
const RequestHistory = () => {
  const { api, user } = useContext(DataContext)
  const isFacility = Boolean(user) && user.role === 'facility'

  // received or made. An individual only ever has "made".
  const [kind, setkind] = useState(isFacility ? 'received' : 'made')
  const [page, setpage] = useState(1)
  const [bookings, setbookings] = useState([])
  const [total, settotal] = useState(0)
  // loading, failed, empty or done
  const [status, setstatus] = useState('loading')
  const [exportOpen, setexportOpen] = useState(false)

  // Only the newest request may fill the list (an older, slower one is ignored)
  const newest = useRef(0)

  const load = async () => {
    newest.current += 1
    const mine = newest.current
    setstatus('loading')
    try {
      const response = await api.get(kinds[kind].path, { params: { page, limit: PAGE_SIZE } })
      if (mine !== newest.current) return
      setbookings(response.data.bookings)
      settotal(response.data.total)
      setstatus(response.data.total === 0 ? 'empty' : 'done')
    } catch (err) {
      if (mine !== newest.current) return
      setstatus('failed')
    }
  }

  useEffect(() => {
    load()
  }, [kind, page])

  const pickKind = (next) => {
    if (next === kind) return
    setkind(next)
    setpage(1)
  }

  const exportTitle = isFacility ? `Export request history (${kinds[kind].name})` : 'Export request history'

  return (
    <div className='accountPart accountHistory'>
      <section className='accountCard'>
        <div className='accountCardHead'>
          <div className='accountCardHeadText'>
            <h2 className='accountCardTitle'>Booking history</h2>
          </div>
        </div>

        <div className='accountCardBody'>
          {/* A facility chooses which list to look at */}
          {isFacility && (
            <div className='accountKindCards' role='group' aria-label='Which bookings'>
              {Object.keys(kinds).map((key) => (
                <button
                  key={key}
                  type='button'
                  className={kind === key ? 'accountKindCard accountKindCardOn' : 'accountKindCard'}
                  onClick={() => pickKind(key)}
                  aria-pressed={kind === key}
                >
                  {kinds[key].name}
                </button>
              ))}
            </div>
          )}

          <ListStates status={status} onRetry={load} failedText='We could not load your bookings.' emptyText={kinds[kind].empty}>
            <div className='accountList'>
              {bookings.map((booking) => (
                <BookingRow booking={booking} kind={kind} key={booking.reference} />
              ))}
            </div>
            <ListPager page={page} total={total} pageSize={PAGE_SIZE} onPage={setpage} />
          </ListStates>
        </div>
      </section>

      <div className='accountActions'>
        <div className='accountActionRow'>
          <button className='accountButton accountButtonGhost' type='button' onClick={() => setexportOpen(true)}>
            <FaFilePdf /> Export request history
          </button>
        </div>
      </div>

      {exportOpen && (
        <ExportModal
          title={exportTitle}
          includes='This file lists every booking in this list: the booking number, date, facility or booker, and each person with their blood details and status.'
          fetchAll={() => fetchAllPages(api, kinds[kind].path, 'bookings', (booking) => booking.reference)}
          renderSheet={(items) => (
            <>
              <h1 className='accountSheetTitle'>AfriPulse Hub: {exportTitle.replace('Export ', '')}</h1>
              <p className='accountSheetMeta'>
                {user ? `${user.name} - ` : ''}Exported on {formatDay(new Date().toISOString())} - {items.length} booking{items.length === 1 ? '' : 's'}
              </p>
              {items.map((booking) => (
                <SheetBooking booking={booking} kind={kind} key={booking.reference} />
              ))}
            </>
          )}
          onClose={() => setexportOpen(false)}
        />
      )}
    </div>
  )
}

export default RequestHistory
