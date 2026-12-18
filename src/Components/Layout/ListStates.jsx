import { FaArrowRotateRight } from 'react-icons/fa6'
import '../../Stylesheets/AccountComponents.css'

// The three states of anything that loads: loading, failed and nothing to show.
// status is 'loading', 'failed', 'empty' or 'done'. When it is 'done' the children are shown.
const ListStates = ({
  status,
  onRetry,
  loadingText = 'Loading...',
  failedText = 'Something went wrong.',
  emptyText = 'Nothing to show yet.',
  children,
}) => {
  if (status === 'loading') {
    return <p className='accountPart accountStateText' role='status'>{loadingText}</p>
  }

  if (status === 'failed') {
    return (
      <p className='accountPart accountStateText' role='alert'>
        {failedText}{' '}
        <button className='accountRetry' type='button' onClick={onRetry}>
          <FaArrowRotateRight /> Try again
        </button>
      </p>
    )
  }

  if (status === 'empty') {
    return <p className='accountPart accountStateText'>{emptyText}</p>
  }

  return children
}

export default ListStates
