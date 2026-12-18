import { useState } from 'react'
import { FaEye, FaEyeSlash, FaChevronDown } from 'react-icons/fa6'
import '../../Stylesheets/AccountComponents.css'

// One box with its label above it, a hint and an error line.
// A password box gets a show/hide eye by itself.
// readOnly makes it look and act like plain text (used while the person is not editing).
export const AccountField = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  hint,
  readOnly,
  autoComplete,
  placeholder,
  min,
  max,
  disabled,
}) => {
  const [shown, setshown] = useState(false)
  const isPassword = type === 'password'

  return (
    <div className='accountPart accountField'>
      <label className='accountLabel' htmlFor={name}>{label}</label>
      <div className='accountInputWrap'>
        <input
          className={
            error
              ? 'accountInput accountInputBad'
              : readOnly || disabled
                ? 'accountInput accountInputOff'
                : 'accountInput'
          }
          id={name}
          name={name}
          type={isPassword && shown ? 'text' : type}
          value={value}
          onChange={onChange || (() => {})}
          readOnly={readOnly}
          disabled={disabled}
          autoComplete={autoComplete}
          placeholder={placeholder}
          min={min}
          max={max}
        />
        {isPassword && (
          <button
            className='accountEye'
            type='button'
            onClick={() => setshown(!shown)}
            aria-label={shown ? 'Hide password' : 'Show password'}
          >
            {shown ? <FaEyeSlash /> : <FaEye />}
          </button>
        )}
      </div>
      {hint && !error && <p className='accountHint'>{hint}</p>}
      {error && <p className='accountError'>{error}</p>}
    </div>
  )
}

// A drop-down list. options can be plain words or { value, label }.
// disabled greys it out (used while the person is not editing).
export const AccountSelect = ({ label, name, value, onChange, options = [], error, disabled }) => {
  const list = options.map((option) => (typeof option === 'string' ? { value: option, label: option } : option))
  // A saved value that is not in the list is still shown, so nothing looks blank by mistake
  if (value && !list.some((option) => option.value === value)) list.push({ value, label: value })

  return (
    <div className='accountPart accountField'>
      <label className='accountLabel' htmlFor={name}>{label}</label>
      <div className='accountInputWrap'>
        <select
          className={error ? 'accountInput accountSelect accountInputBad' : disabled ? 'accountInput accountSelect accountInputOff' : 'accountInput accountSelect'}
          id={name}
          name={name}
          value={value}
          onChange={onChange || (() => {})}
          disabled={disabled}
        >
          <option value=''></option>
          {list.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        <FaChevronDown className='accountSelectArrow' />
      </div>
      {error && <p className='accountError'>{error}</p>}
    </div>
  )
}

// One line of feedback. kind is 'bad' (red) or 'good' (green). Nothing shows when text is empty.
export const AccountNote = ({ text, kind = 'bad' }) => {
  if (!text) return null
  return <p className={kind === 'good' ? 'accountNote accountNoteGood' : 'accountNote accountNoteBad'}>{text}</p>
}
