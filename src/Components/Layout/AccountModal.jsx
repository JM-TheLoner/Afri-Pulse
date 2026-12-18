import { useEffect, useRef, useId } from 'react'
import { createPortal } from 'react-dom'
import '../../Stylesheets/AccountComponents.css'

// The box every popup on the account page sits in: a dark layer behind, and a card with a title.
// It closes on Escape or a click outside the card, unless canClose is false (for example while saving).
// size='wide' makes the card a little wider.
const AccountModal = ({ title, onClose, canClose = true, size, children }) => {
  const boxRef = useRef(null)
  const titleId = useId()

  // Always the newest values, without restarting the effect below on every render
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  const canCloseRef = useRef(canClose)
  canCloseRef.current = canClose

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && canCloseRef.current) closeRef.current()
    }
    document.addEventListener('keydown', onKey)

    // The page behind does not scroll while the popup is open
    const before = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (boxRef.current) boxRef.current.focus()

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = before
    }
  }, [])

  const handleOutside = (e) => {
    if (e.target === e.currentTarget && canClose) onClose()
  }

  return createPortal(
    <div className='accountPart accountOverlay fadeIn' onMouseDown={handleOutside}>
      <div
        className={size === 'wide' ? 'accountModalBox accountModalBoxWide' : 'accountModalBox'}
        role='dialog'
        aria-modal='true'
        aria-labelledby={titleId}
        tabIndex={-1}
        ref={boxRef}
      >
        <div className='accountCardHead'>
          <h2 className='accountCardTitle' id={titleId}>{title}</h2>
        </div>
        <div className='accountModalBody'>{children}</div>
      </div>
    </div>,
    document.body
  )
}

export default AccountModal
