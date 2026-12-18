import { FaChevronLeft, FaChevronRight } from 'react-icons/fa6'
import '../../Stylesheets/AccountComponents.css'

// Previous and Next buttons with "Page 2 of 5" between them. Nothing shows when everything fits on one page.
const ListPager = ({ page, total, pageSize, onPage }) => {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  if (total <= pageSize) return null

  return (
    <div className='accountPart accountPager'>
      <button
        type='button'
        className='accountPagerBtn'
        onClick={() => onPage(page - 1)}
        disabled={page <= 1}
        aria-label='Previous page'
      >
        <FaChevronLeft />
      </button>
      <span className='accountPagerText'>Page {page} of {totalPages}</span>
      <button
        type='button'
        className='accountPagerBtn'
        onClick={() => onPage(page + 1)}
        disabled={page >= totalPages}
        aria-label='Next page'
      >
        <FaChevronRight />
      </button>
    </div>
  )
}

export default ListPager
