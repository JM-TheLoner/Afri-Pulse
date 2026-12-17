import '../../Stylesheets/AuthComponents.css'
import { useState } from 'react'
import { FaEye, FaEyeSlash, FaChevronDown, FaCheck } from 'react-icons/fa6'

// ---------------------------------------------------------------
// Everything the Login, Register, Forgot password and Reset password
// pages share. Edit AuthComponents.css to restyle all four at once.
// ---------------------------------------------------------------

// The centred box every auth page sits in.
// title, subtitle: the text at the top
// top: optional (for example the progress bars on Register)
// footer: optional line at the bottom (for example "New here? Create an account")
// children: the form itself
export const AuthContainer = ({ title, subtitle, top, footer, children }) => {
  return (
    <div className='authPage'>
      <div className='authBox'>
        {top}
        <div className='authBoxInner'>
          {title && <h1 className='authTitle'>{title}</h1>}
          {subtitle && <p className='authSubtitle'>{subtitle}</p>}
          {children}
          {footer && <p className='authFooter'>{footer}</p>}
        </div>
      </div>
    </div>
  )
}

// One input box with its icon, a label that moves up when you type, and an error line.
// A password field gets a show/hide eye by itself.
export const AuthField = ({
  label,
  icon,
  type = 'text',
  name,
  value,
  onChange,
  error,
  autoComplete,
  disabled,
}) => {
  const [focused, setfocused] = useState(false)
  const [shown, setshown] = useState(false)

  const isPassword = type === 'password'
  const raised = focused || Boolean(value)

  return (
    <div className='authField'>
      <div
        className={
          error
            ? 'authFieldBox authFieldBoxBad'
            : focused
              ? 'authFieldBox authFieldBoxFocus'
              : 'authFieldBox'
        }
      >
        {icon && <span className='authFieldIcon'>{icon}</span>}
        <div className='authFieldMain'>
          <label className={raised ? 'authFieldLabel authFieldLabelUp' : 'authFieldLabel'} htmlFor={name}>
            {label}
          </label>
          <input
            className='authFieldInput'
            id={name}
            name={name}
            type={isPassword && shown ? 'text' : type}
            value={value}
            onChange={onChange}
            onFocus={() => setfocused(true)}
            onBlur={() => setfocused(false)}
            autoComplete={autoComplete}
            disabled={disabled}
            onCopy={isPassword ? (e) => e.preventDefault() : undefined}
            onCut={isPassword ? (e) => e.preventDefault() : undefined}
          />
        </div>
        {isPassword && (
          <button
            className='authFieldEye'
            type='button'
            onClick={() => setshown(!shown)}
            aria-label={shown ? 'Hide password' : 'Show password'}
          >
            {shown ? <FaEyeSlash /> : <FaEye />}
          </button>
        )}
      </div>
      {error && <p className='authFieldError'>{error}</p>}
    </div>
  )
}

// A dropdown that looks like AuthField (used for State and City).
// options: a list of words, like ['Lagos', 'Abuja'], or of { value, label }
// disabled greys it out (for example City until a State is picked)
export const AuthSelect = ({ label, icon, name, value, onChange, options = [], error, disabled }) => {
  const [focused, setfocused] = useState(false)
  const raised = focused || Boolean(value)

  return (
    <div className='authField'>
      <div
        className={
          error
            ? 'authFieldBox authFieldBoxBad'
            : disabled
              ? 'authFieldBox authFieldBoxOff'
              : focused
                ? 'authFieldBox authFieldBoxFocus'
                : 'authFieldBox'
        }
      >
        {icon && <span className='authFieldIcon'>{icon}</span>}
        <div className='authFieldMain'>
          <label className={raised ? 'authFieldLabel authFieldLabelUp' : 'authFieldLabel'} htmlFor={name}>
            {label}
          </label>
          <select
            className='authFieldInput authSelectInput'
            id={name}
            name={name}
            value={value}
            onChange={onChange}
            onFocus={() => setfocused(true)}
            onBlur={() => setfocused(false)}
            disabled={disabled}
          >
            <option value=''></option>
            {options.map((option) => {
              const optionValue = typeof option === 'string' ? option : option.value
              const optionLabel = typeof option === 'string' ? option : option.label
              return (
                <option key={optionValue} value={optionValue}>
                  {optionLabel}
                </option>
              )
            })}
          </select>
          <FaChevronDown className='authSelectArrow' />
        </div>
      </div>
      {error && <p className='authFieldError'>{error}</p>}
    </div>
  )
}

// One tick box. What you put between the tags becomes its text (it can hold a link).
//   <AuthCheckbox name='agree' checked={agree} onChange={...}>I agree to the <a href=''>Terms</a></AuthCheckbox>
export const AuthCheckbox = ({ name, checked, onChange, error, children }) => {
  return (
    <div className='authCheckWrap'>
      <label className='authCheck'>
        <input className='authCheckInput' type='checkbox' name={name} checked={checked} onChange={onChange} />
        <span className={error ? 'authCheckBox authCheckBoxBad' : 'authCheckBox'}>
          {checked && <FaCheck className='authCheckTick' />}
        </span>
        <span className='authCheckText'>{children}</span>
      </label>
      {error && <p className='authFieldError'>{error}</p>}
    </div>
  )
}

// A titled group of tick boxes in two columns (for the blood components)
export const AuthChecks = ({ label, error, children }) => {
  return (
    <div className='authChecks'>
      {label && <p className='authChecksLabel'>{label}</p>}
      <div className='authChecksGrid'>{children}</div>
      {error && <p className='authFieldError'>{error}</p>}
    </div>
  )
}

// Two things side by side (State and City). They stack on very small screens.
export const AuthRow = ({ children }) => {
  return <div className='authRow'>{children}</div>
}

// The full-width button. loading shows loadingText and blocks clicking.
// variant 'ghost' is the quiet outlined look (for Back)
export const AuthButton = ({
  text,
  type = 'submit',
  onClick,
  disabled,
  loading,
  loadingText = 'Please wait...',
  variant = 'solid',
}) => {
  return (
    <button
      className={variant === 'ghost' ? 'authButton authButtonGhost' : 'authButton'}
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading ? loadingText : text}
    </button>
  )
}

// Two buttons side by side (Back and Next)
export const AuthButtonRow = ({ children }) => {
  return <div className='authButtonRow'>{children}</div>
}

// One line of feedback under the button. kind is 'bad' (red) or 'good' (green).
// It keeps its space when empty, so the box does not jump when a message appears.
export const AuthNote = ({ text, kind = 'bad' }) => {
  return <p className={kind === 'good' ? 'authNote authNoteGood' : 'authNote authNoteBad'}>{text}</p>
}