import { useState, useContext, useEffect } from 'react'
import { Link } from 'react-router-dom'
import DataContext from '../../Context/DataContext'
import ListStates from './ListStates'
import { componentLabel, formatDay, monthName, monthShort } from './accountHelpers'
import '../../Stylesheets/AccountComponents.css'

// Where the "Make a booking" button goes
const BOOKING_PATH = '/bookings'


// One number with a name under it
const Tile = ({ label, value, note }) => (
  <div className='accountTile'>
    <p className='accountTileValue'>{value}</p>
    <p className='accountTileLabel'>{label}</p>
    {note && <p className='accountTileNote'>{note}</p>}
  </div>
)

// Adds up the counts of places that share a name (capitals do not matter) and returns the biggest one
const topPlace = (rows, nameOf, countOf) => {
  const totals = new Map()
  rows.forEach((row) => {
    const name = nameOf(row)
    if (!name) return
    const key = name.toLowerCase()
    const found = totals.get(key) || { name, count: 0 }
    found.count += countOf(row)
    totals.set(key, found)
  })
  let best = null
  totals.forEach((item) => {
    if (!best || item.count > best.count) best = item
  })
  return best
}

// Works out the highlights from the numbers the backend sent
const highlightsOf = (stats) => {
  const donations = stats.donations
  const requests = stats.requests

  // Preferred state, then the city used most inside that state (completed bookings only)
  const places = [...donations.byLocation, ...requests.byLocation]
  const state = topPlace(places, (row) => row.state, (row) => row.count)
  const city = state
    ? topPlace(
        places.filter((row) => row.state && row.state.toLowerCase() === state.name.toLowerCase()),
        (row) => row.city,
        (row) => row.count
      )
    : null

  // Donations or requests, whichever there are more of
  let type = 'None yet'
  if (donations.total > requests.total) type = 'Donations'
  else if (requests.total > donations.total) type = 'Requests'
  else if (donations.total > 0) type = 'Equal'

  // The month with the most completed bookings. If two months tie, the newer one wins.
  let busiest = null
  stats.monthly.forEach((month) => {
    const count = month.donations + month.requests
    if (count > 0 && (!busiest || count >= busiest.count)) busiest = { ...month, count }
  })

  return { state, city, type, busiest }
}

// The donations card and the requests card look the same, so one piece draws both
const KindCard = ({ title, subtitle, block , command}) => {
  // component or location: which list is shown
  const [view, setview] = useState('component')

  return (
    <section className='accountCard'>
      <div className='accountStatTabs' aria-label={`${title} lists`}>
        <button 
          type='button'
          className={title === 'Donations' ? 'accountTab accountTabOn' : 'accountTab'}
          onClick={command}
        >
          Donate
        </button>
        <button 
          type='button'
          className={title === 'Requests' ? 'accountTab accountTabOn' : 'accountTab'}
          onClick={command}
        >
          Request
        </button>
      </div>

      <div className='accountCardHead'>
        <div className='accountCardHeadText'>
          <h2 className='accountCardTitle'>{title}</h2>
          <p className='accountCardSub'>{subtitle}</p>
        </div>
      </div>
      <div className='accountCardBody'>
        <div className='accountTilesOne'>
          <Tile label='Total' value={block.total} />
        </div>
        <div className='accountTilesThree'>
          <Tile label='Pending' value={block.pending} />
          <Tile label='Completed' value={block.completed} />
          <Tile label='Cancelled' value={block.cancelled} />
        </div>
        <p className='accountFact'>
          Last completed: <strong>{block.lastCompleted ? formatDay(block.lastCompleted) : 'None yet'}</strong>
        </p>

        <div className='accountTabs' role='group' aria-label={`${title} lists`}>
          <button
            type='button'
            className={view === 'component' ? 'accountTab accountTabOn' : 'accountTab'}
            onClick={() => setview('component')}
            aria-pressed={view === 'component'}
          >
            By component
          </button>
          <button
            type='button'
            className={view === 'location' ? 'accountTab accountTabOn' : 'accountTab'}
            onClick={() => setview('location')}
            aria-pressed={view === 'location'}
          >
            By location
          </button>
        </div>
        <p className='accountHint'>Completed {title.toLowerCase()} only.</p>

        {view === 'component' && (
          block.byComponent.length === 0 ? (
            <p className='accountHint'>Nothing completed yet.</p>
          ) : (
            <ul className='accountList'>
              {block.byComponent.map((row) => (
                <li className='accountRow accountRowPlain' key={row.component}>
                  <span>{componentLabel(row.component)}</span>
                  <strong>{row.count}</strong>
                </li>
              ))}
            </ul>
          )
        )}

        {view === 'location' && (
          block.byLocation.length === 0 ? (
            <p className='accountHint'>Nothing completed yet.</p>
          ) : (
            <ul className='accountList'>
              {block.byLocation.map((row, index) => (
                <li className='accountRow accountRowPlain' key={`${row.state}-${row.city}-${index}`}>
                  <span>{row.city && row.state ? `${row.city}, ${row.state}` : 'Place no longer available'}</span>
                  <strong>{row.count}</strong>
                </li>
              ))}
            </ul>
          )
        )}
      </div>
    </section>
  )
}

// The statistics option: an overview card, a donations card, a requests card and a 12 month chart.
// The numbers count people (one person in a booking is one), not booking numbers.
const Statistics = () => {
  const { api } = useContext(DataContext)

  const [stats, setstats] = useState(null)
  // loading, failed, empty or done
  const [status, setstatus] = useState('loading')
  //which stat is shown: donate or recieve
  const [whichStat, setwhichStat] = useState('donate')


  const changeWhichStat = () => {
    if (whichStat === 'donate') {
      setwhichStat('recieve')
    } else {
      setwhichStat('donate')
    }
  }

  const load = async () => {
    setstatus('loading')
    try {
      const response = await api.get('/stats')
      const found = response.data.stats
      setstats(found)
      setstatus(found.donations.total + found.requests.total === 0 ? 'empty' : 'done')
    } catch (err) {
      setstatus('failed')
    }
  }

  useEffect(() => {
    load()
  }, [])

  const isFacility = Boolean(stats) && stats.scope === 'facility'
  const highlights = status === 'done' ? highlightsOf(stats) : null

  // The tallest bar in the chart sets the scale
  const tallest = status === 'done'
    ? Math.max(1, ...stats.monthly.map((month) => Math.max(month.donations, month.requests)))
    : 1

  return (
    <div className='accountPart accountStats'>
      <ListStates
        status={status === 'empty' ? 'done' : status}
        onRetry={load}
        failedText='We could not load your statistics.'
      >
        {status === 'empty' && (
          <section className='accountCard'>
            <div className='accountCardHead'>
              <h2 className='accountCardTitle'>Statistics</h2>
            </div>
            <div className='accountCardBody'>
              <p className='accountStateText'>
                {isFacility ? 'No bookings have been made at your facility yet.' : 'You have no bookings yet.'}
              </p>
            </div>
          </section>
        )}

        {status === 'done' && (
          <>
            {/* Card 1: everything together */}
            <section className='accountCard'>
              <div className='accountCardHead'>
                <div className='accountCardHeadText'>
                  <h2 className='accountCardTitle'>Statistics</h2>
                  <p className='accountCardSub'>
                    {isFacility ? 'Bookings made at your facility.' : 'Bookings you have made.'}
                  </p>
                </div>
              </div>
              <div className='accountCardBody'>
                <div className='accountTilesOne'>
                  <Tile label='Total bookings' value={stats.donations.total + stats.requests.total} />
                </div>
                <div className='accountTilesTwo'>
                  <Tile label='Donations' value={stats.donations.total} />
                  <Tile label='Requests' value={stats.requests.total} />
                </div>

                <div className='accountTilesThree'>
                  <Tile
                    label='Pending'
                    value={stats.donations.pending + stats.requests.pending}
                  />
                  <Tile
                    label='Completed'
                    value={stats.donations.completed + stats.requests.completed}
                  />
                  <Tile
                    label='Cancelled'
                    value={stats.donations.cancelled + stats.requests.cancelled}
                  />
                </div>
                <h3 className='accountSection'>Highlights</h3>
                <ul className='accountList'>
                  {!isFacility && (
                    <li className='accountRow accountRowPlain'>
                      <span>Preferred state</span>
                      <strong>{highlights.state ? highlights.state.name : 'None yet'}</strong>
                    </li>
                  )}
                  {!isFacility && (
                    <li className='accountRow accountRowPlain'>
                      <span>Preferred city</span>
                      <strong>{highlights.city ? highlights.city.name : 'None yet'}</strong>
                    </li>
                  )}
                  <li className='accountRow accountRowPlain'>
                    <span>Most frequent type</span>
                    <strong>{highlights.type}</strong>
                  </li>
                  <li className='accountRow accountRowPlain'>
                    <span>Busiest month</span>
                    <strong>
                      {highlights.busiest
                        ? `${monthName(highlights.busiest.month)}`
                        : 'None yet'}
                    </strong>
                  </li>
                </ul>
              </div>
            </section>

            {/* Card 2 and card 3 */}
            <KindCard
              title={whichStat === 'donate' ? 'Donations' : 'Requests'}
              subtitle={
                whichStat === 'donate' ?
                isFacility ? 'People who booked to donate at your facility.' : 'Donations you have booked.'
                : isFacility ? 'People who asked for blood at your facility.' : 'Blood requests you have made.'
              }
              block={whichStat === 'donate' ? stats.donations : stats.requests}
              command={changeWhichStat}
            />

            {/* Card 4: the last 12 months. If you do not want this chart, delete this whole section. */}
            <section className='accountCard'>
              <div className='accountCardHead'>
                <div className='accountCardHeadText'>
                  <h2 className='accountCardTitle'>Last 12 months</h2>
                  <p className='accountCardSub'>Completed bookings in each month.</p>
                </div>
              </div>
              <div className='accountCardBody'>
                <div className='accountLegend'>
                  <span className='accountLegendItem'><span className='accountSwatch accountSwatchDonations'></span> Donations</span>
                  <span className='accountLegendItem'><span className='accountSwatch accountSwatchRequests'></span> Requests</span>
                </div>
                <div className='accountChart'>
                  {stats.monthly.map((month) => (
                    <div
                      className='accountChartGroup'
                      key={month.month}
                      title={`${monthName(month.month)}: ${month.donations} donations, ${month.requests} requests`}
                    >
                      <div className='accountBars'>
                        <span className='accountBar accountBarDonations' style={{ height: `${(month.donations / tallest) * 100}%` }}></span>
                        <span className='accountBar accountBarRequests' style={{ height: `${(month.requests / tallest) * 100}%` }}></span>
                      </div>
                      <span className='accountChartLabel'>{monthShort(month.month)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {/* Under all the cards */}
        <div className='accountActions'>
          <div className='accountActionRow'>
            <Link className='accountButton accountButtonGhost' to={BOOKING_PATH}>Make a booking</Link>
          </div>
        </div>
      </ListStates>
    </div>
  )
}

export default Statistics
