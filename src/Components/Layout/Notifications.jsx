import { useState, useContext, useEffect, useRef } from 'react'
import { FaFilePdf } from 'react-icons/fa6'
import DataContext from '../../Context/DataContext'
import ListStates from './ListStates'
import ListPager from './ListPager'
import ExportModal from './ExportModal'
import { PAGE_SIZE, formatDay, formatDateTime, fetchAllPages } from './accountHelpers'
import '../../Stylesheets/AccountComponents.css'

// The notifications option: every notice for this account, newest first. They are plain text, with no links.
const Notifications = () => {
  const { api, user } = useContext(DataContext)

  const [page, setpage] = useState(1)
  const [notices, setnotices] = useState([])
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
      const response = await api.get('/notifications', { params: { page, limit: PAGE_SIZE } })
      if (mine !== newest.current) return
      setnotices(response.data.notifications)
      settotal(response.data.total)
      setstatus(response.data.total === 0 ? 'empty' : 'done')
    } catch (err) {
      if (mine !== newest.current) return
      setstatus('failed')
    }
  }

  useEffect(() => {
    load()
  }, [page])

  return (
    <div className='accountPart accountNotices'>
      <section className='accountCard'>
        <div className='accountCardHead'>
          <div className='accountCardHeadText'>
            <h2 className='accountCardTitle'>Notifications</h2>
          </div>
        </div>

        <div className='accountCardBody'>
          <ListStates status={status} onRetry={load} failedText='We could not load your notifications.' emptyText='You have no notifications yet.'>
            <div className='accountList'>
              {notices.map((notice) => (
                <div className='accountRow' key={notice.id}>
                  <div className='accountRowMain'>
                    <p className='accountRowText'>{notice.message}</p>
                    <p className='accountRowText accountRowMuted'>{formatDateTime(notice.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
            <ListPager page={page} total={total} pageSize={PAGE_SIZE} onPage={setpage} />
          </ListStates>
        </div>
      </section>

      <div className='accountActions'>
        <div className='accountActionRow'>
          <button className='accountButton accountButtonGhost' type='button' onClick={() => setexportOpen(true)}>
            <FaFilePdf /> Export notifications
          </button>
        </div>
      </div>

      {exportOpen && (
        <ExportModal
          title='Export notifications'
          includes='This file lists every notification on this account, with its date and time.'
          fetchAll={() => fetchAllPages(api, '/notifications', 'notifications', (notice) => notice.id)}
          renderSheet={(items) => (
            <>
              <h1 className='accountSheetTitle'>AfriPulse Hub: Notifications</h1>
              <p className='accountSheetMeta'>
                {user ? `${user.name} - ` : ''}Exported on {formatDay(new Date().toISOString())} - {items.length} notification{items.length === 1 ? '' : 's'}
              </p>
              {items.map((notice) => (
                <div className='accountSheetItem' key={notice.id}>
                  <p className='accountSheetLine'><strong>{formatDateTime(notice.createdAt)}</strong></p>
                  <p className='accountSheetLine'>{notice.message}</p>
                </div>
              ))}
            </>
          )}
          onClose={() => setexportOpen(false)}
        />
      )}
    </div>
  )
}

export default Notifications
