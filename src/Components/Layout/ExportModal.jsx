import { useState, useEffect, useRef } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import AccountModal from './AccountModal'
import { AccountNote } from './AccountField'
import '../../Stylesheets/AccountComponents.css'

// The warning shown before a download. Change the wording here.
const DISCLAIMER =
  'This file holds personal information about you, and about the people and facilities in your bookings. ' +
  'Once you download it, you are responsible for how you keep, share and use it, and AfriPulse Hub is not liable ' +
  'for anything that happens with it after it leaves the site. AfriPulse Hub only connects people and blood ' +
  'facilities. It is not a hospital or medical record system, so this file is not a medical record and should not ' +
  'be used as proof of a donation or of treatment.'

// How the printed page looks. It prints from its own hidden page (an iframe), so nothing on the
// website can hide it or change its colours. Change the sizes and colours here.
const PRINT_CSS = `
  body { margin: 0; padding: 24px; font-family: Arial, Helvetica, sans-serif; font-size: 12pt; line-height: 1.4; color: #000; background: #fff; }
  .accountSheetTitle { margin: 0 0 4pt; font-size: 18pt; }
  .accountSheetMeta { margin: 0 0 14pt; font-size: 10pt; color: #444; }
  .accountSheetItem { padding: 8pt 0; border-top: 1px solid #bbb; break-inside: avoid; }
  .accountSheetLine { margin: 0 0 3pt; }
  .accountSheetPeople { margin: 4pt 0 0; padding-left: 16pt; }
  p { margin: 0 0 3pt; }
`

// A popup that asks "are you sure?", shows the warning, and only lets the person download after they tick the box.
//   title: the heading, for example 'Export request history'
//   includes: one line saying what the file will contain
//   fetchAll: a function that gets the whole list (waits for every page) and returns it
//   renderSheet: a function that gets that list and returns what should be printed
//   onClose: closes the popup
const ExportModal = ({ title, includes, fetchAll, renderSheet, onClose }) => {
  const [agreed, setagreed] = useState(false)
  // idle, preparing (getting the list) or failed
  const [status, setstatus] = useState('idle')
  // True once the print window has been opened (the popup then waits for it to close)
  const [printing, setprinting] = useState(false)

  const closeRef = useRef(onClose)
  closeRef.current = onClose
  const aliveRef = useRef(true)

  useEffect(() => {
    aliveRef.current = true
    return () => {
      aliveRef.current = false
    }
  }, [])

  // Puts the list on a hidden page and opens the browser's print window for it.
  const openPrint = (items) => {
    const frame = document.createElement('iframe')
    frame.setAttribute('aria-hidden', 'true')
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden'
    document.body.appendChild(frame)

    const doc = frame.contentWindow.document
    doc.open()
    doc.write(
      '<!doctype html><html><head><meta charset="utf-8"><title>AfriPulse Hub</title><style>' +
        PRINT_CSS +
        '</style></head><body>' +
        renderToStaticMarkup(renderSheet(items)) +
        '</body></html>'
    )
    doc.close()

    const finish = () => {
      frame.remove()
      closeRef.current()
    }
    frame.contentWindow.addEventListener('afterprint', finish, { once: true })
    // Wait a moment so the page is drawn before the print window opens
    setTimeout(() => {
      frame.contentWindow.focus()
      frame.contentWindow.print()
    }, 250)
  }

  const handleDownload = async () => {
    if (!agreed || status === 'preparing') return
    setstatus('preparing')
    try {
      const items = await fetchAll()
      if (!aliveRef.current) return
      setprinting(true)
      openPrint(items)
    } catch (err) {
      if (aliveRef.current) setstatus('failed')
    }
  }

  return (
    <>
      <AccountModal title={title} onClose={onClose} canClose={status !== 'preparing' && !printing} size='wide'>
        <p className='accountModalText'>Are you sure you want to export all this information?</p>
        {includes && <p className='accountModalText accountModalMuted'>{includes}</p>}
        <p className='accountDisclaimer'>{DISCLAIMER}</p>

        <label className='accountCheckRow'>
          <input
            type='checkbox'
            checked={agreed}
            onChange={(e) => setagreed(e.target.checked)}
            disabled={status === 'preparing'}
          />
          <span>I understand</span>
        </label>

        {status === 'failed' && (
          <AccountNote text='Something went wrong. Check your internet connection and try again.' />
        )}

        <div className='accountModalButtons'>
          <button className='accountButton accountButtonGhost' type='button' onClick={onClose} disabled={status === 'preparing'}>
            Cancel
          </button>
          <button className='accountButton accountButtonSafe' type='button' onClick={handleDownload} disabled={!agreed || status === 'preparing'}>
            {status === 'preparing' ? 'Preparing your file...' : 'Download PDF'}
          </button>
        </div>
      </AccountModal>

    </>
  )
}

export default ExportModal