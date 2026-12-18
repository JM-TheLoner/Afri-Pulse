import '../../Stylesheets/AccountComponents.css'
import DataContext from '../../Context/DataContext'
import AccountModal from './AccountModal'
import ListStates from './ListStates'
import ChangePasswordModal from './ChangePasswordModal'
import DeleteAccountModal from './DeleteAccountModal'
import { AccountField, AccountSelect, AccountNote } from './AccountField'
import {  componentOptions, componentLabel, bloodTypes, bloodTypeLabel, weekDays, formatDay, todayText } from './accountHelpers'
import { useState, useContext, useEffect } from 'react'
import { FaPencil, FaRightFromBracket, FaTrashCan, FaPlus, FaXmark } from 'react-icons/fa6'

// Simple check for a phone number (same rule as the backend)
const phoneLooksRight = (phone) => /^[0-9+()\-\s]{7,20}$/.test(phone)

// The most closed dates the backend accepts
const MAX_CLOSED_DATES = 200

// Turns what the backend sent into the boxes of the form (everything as text or simple lists)
const formFrom = (account) => ({
  name: account.name || '',
  phone: account.phone || '',
  state: account.state || '',
  city: account.city || '',
  address: account.address || '',
  componentsHandled: account.componentsHandled || [],
  stockAvailable: account.stockAvailable || [],
  donationNeeds: account.donationNeeds || [],
  openDays: account.openDays || [],
  dailyLimit: account.dailyLimit === null || account.dailyLimit === undefined ? '' : String(account.dailyLimit),
  noLimit: account.dailyLimit === null || account.dailyLimit === undefined,
  closedDates: account.closedDates || [],
  newDate: '',
})

// Lists in a fixed order, so two lists with the same things in them compare as equal
const entryKey = (entry) => `${entry.component}|${entry.group}|${entry.rh}`
const sortedEntries = (list) =>
  list
    .map((entry) => ({ component: entry.component, group: entry.group, rh: entry.rh }))
    .sort((a, b) => entryKey(a).localeCompare(entryKey(b)))
const sortedWords = (list) => [...list].sort()
const sortedNumbers = (list) => [...list].sort((a, b) => a - b)
const sameList = (a, b) => JSON.stringify(a) === JSON.stringify(b)

// The blood types a facility has (or needs) for each component it handles. Tap a type to switch it on or off.
const BloodPicker = ({ components, entries, editing, onToggle, error }) => {
  if (components.length === 0) {
    return <p className='accountHint'>Choose at least one blood component above first.</p>
  }

  return (
    <div className='accountPart accountPicker'>
      {components.map((component) => (
        <div className='accountPickerRow' key={component}>
          <p className='accountPickerName'>{componentLabel(component)}</p>
          <div className='accountChips'>
            {bloodTypes.map((type) => {
              const on = entries.some((entry) => entry.component === component && entry.group === type.group && entry.rh === type.rh)
              return (
                <button
                  key={bloodTypeLabel(type)}
                  type='button'
                  className={on ? 'accountChip accountChipOn' : 'accountChip'}
                  onClick={() => onToggle(component, type)}
                  disabled={!editing}
                  aria-pressed={on}
                >
                  {bloodTypeLabel(type)}
                </button>
              )
            })}
          </div>
        </div>
      ))}
      {error && <p className='accountError'>{error}</p>}
    </div>
  )
}

// The general information card: what the person can see about their account, with an edit mode.
// A facility also sees (and can edit) its address, blood components, stock, needs and schedule.
const AccountInfo = () => {
  const { api, user, setuser, logout, locations = [] } = useContext(DataContext)

  const [account, setaccount] = useState(null)
  // loading, failed or done
  const [status, setstatus] = useState('loading')

  // false until the pencil is pressed. Leaving the page (or reloading) puts it back to false.
  const [editing, setediting] = useState(false)
  const [form, setform] = useState(null)
  const [errors, seterrors] = useState({})
  const [note, setnote] = useState('')
  const [noteKind, setnoteKind] = useState('good')
  const [saving, setsaving] = useState(false)

  const [passwordOpen, setpasswordOpen] = useState(false)
  const [deleteOpen, setdeleteOpen] = useState(false)
  // When a facility changes its name, state, city or address, the changes wait here for a "yes"
  const [pendingBody, setpendingBody] = useState(null)

  const load = async () => {
    setstatus('loading')
    try {
      const response = await api.get('/account')
      setaccount(response.data.account)
      setstatus('done')
    } catch (err) {
      setstatus('failed')
    }
  }

  useEffect(() => {
    load()
  }, [])

  const isFacility = Boolean(account) && account.role === 'facility'

  // While editing the boxes show the form. Otherwise they show the saved account.
  const shown = account ? (editing ? form : formFrom(account)) : null

  const startEdit = () => {
    setform(formFrom(account))
    seterrors({})
    setnote('')
    setediting(true)
  }

  const cancelEdit = () => {
    setediting(false)
    seterrors({})
    setnote('')
  }

  // ---- changing the boxes ----
  const change = (field) => (e) => {
    setform({ ...form, [field]: e.target.value })
    seterrors({ ...errors, [field]: '' })
    setnote('')
  }

  // Picking a state empties the city
  const changeState = (e) => {
    setform({ ...form, state: e.target.value, city: '' })
    seterrors({ ...errors, state: '', city: '' })
    setnote('')
  }

  const toggleComponent = (value) => {
    const has = form.componentsHandled.includes(value)
    const handled = has ? form.componentsHandled.filter((item) => item !== value) : [...form.componentsHandled, value]
    setform({
      ...form,
      componentsHandled: handled,
      // stock and needs of a component that is no longer handled go too
      stockAvailable: form.stockAvailable.filter((entry) => handled.includes(entry.component)),
      donationNeeds: form.donationNeeds.filter((entry) => handled.includes(entry.component)),
    })
    seterrors({ ...errors, componentsHandled: '', stockAvailable: '', donationNeeds: '' })
    setnote('')
  }

  const toggleBlood = (field) => (component, type) => {
    const list = form[field]
    const has = list.some((entry) => entry.component === component && entry.group === type.group && entry.rh === type.rh)
    setform({
      ...form,
      [field]: has
        ? list.filter((entry) => !(entry.component === component && entry.group === type.group && entry.rh === type.rh))
        : [...list, { component, group: type.group, rh: type.rh }],
    })
    seterrors({ ...errors, [field]: '' })
    setnote('')
  }

  const toggleDay = (number) => {
    const has = form.openDays.includes(number)
    setform({ ...form, openDays: has ? form.openDays.filter((item) => item !== number) : [...form.openDays, number] })
    seterrors({ ...errors, openDays: '' })
    setnote('')
  }

  const addClosedDate = () => {
    const date = form.newDate
    if (!date) {
      seterrors({ ...errors, closedDates: 'Pick a date first' })
      return
    }
    if (date < todayText()) {
      seterrors({ ...errors, closedDates: 'Choose today or a later date' })
      return
    }
    if (form.closedDates.includes(date)) {
      seterrors({ ...errors, closedDates: 'That date is already in the list' })
      return
    }
    if (form.closedDates.length >= MAX_CLOSED_DATES) {
      seterrors({ ...errors, closedDates: `You can add up to ${MAX_CLOSED_DATES} dates` })
      return
    }
    setform({ ...form, closedDates: [...form.closedDates, date].sort(), newDate: '' })
    seterrors({ ...errors, closedDates: '' })
    setnote('')
  }

  const removeClosedDate = (date) => {
    setform({ ...form, closedDates: form.closedDates.filter((item) => item !== date) })
  }

  // ---- checking and saving ----
  const check = () => {
    const found = {}
    const name = form.name.trim()
    if (name.length < 2) found.name = isFacility ? 'Enter the facility name' : 'Enter your full name'
    else if (name.length > 100) found.name = 'Name is too long'

    const phone = form.phone.trim()
    if (isFacility && !phone) found.phone = 'Enter your phone number'
    else if (phone && !phoneLooksRight(phone)) found.phone = 'Enter a valid phone number'

    if (isFacility) {
      if (!form.state) found.state = 'Choose a state'
      if (!form.city) found.city = 'Choose a city'
      const address = form.address.trim()
      if (address.length < 5) found.address = 'Enter the full address'
      else if (address.length > 200) found.address = 'Address is too long'
      if (form.componentsHandled.length === 0) found.componentsHandled = 'Choose at least one'
      if (!form.noLimit) {
        const limit = Number(form.dailyLimit)
        if (form.dailyLimit === '' || !Number.isInteger(limit) || limit < 1 || limit > 100000) {
          found.dailyLimit = 'Enter a whole number from 1 to 100000, or tick No limit'
        }
      }
    }
    return found
  }

  // Only what changed is sent to the backend
  const buildBody = () => {
    const body = {}
    const name = form.name.trim()
    if (name !== account.name) body.name = name

    // An empty phone, state or city clears it (for individuals; a facility cannot leave them empty)
    const phone = form.phone.trim()
    if (phone !== (account.phone || '')) body.phone = phone
    if (form.state !== (account.state || '')) body.state = form.state
    if (form.city !== (account.city || '')) body.city = form.city

    if (isFacility) {
      const address = form.address.trim()
      if (address !== account.address) body.address = address
      if (!sameList(sortedWords(form.componentsHandled), sortedWords(account.componentsHandled))) {
        body.componentsHandled = form.componentsHandled
      }
      if (!sameList(sortedEntries(form.stockAvailable), sortedEntries(account.stockAvailable))) {
        body.stockAvailable = form.stockAvailable
      }
      if (!sameList(sortedEntries(form.donationNeeds), sortedEntries(account.donationNeeds))) {
        body.donationNeeds = form.donationNeeds
      }
      if (!sameList(sortedNumbers(form.openDays), sortedNumbers(account.openDays))) {
        body.openDays = form.openDays
      }
      const limit = form.noLimit ? null : Number(form.dailyLimit)
      const oldLimit = account.dailyLimit === undefined ? null : account.dailyLimit
      if (limit !== oldLimit) body.dailyLimit = limit
      if (!sameList(sortedWords(form.closedDates), sortedWords(account.closedDates))) {
        body.closedDates = form.closedDates
      }
    }
    return body
  }

  const startSave = () => {
    if (saving) return
    const found = check()
    seterrors(found)
    if (Object.keys(found).length > 0) {
      setnoteKind('bad')
      setnote('Please fix the highlighted boxes.')
      return
    }

    const body = buildBody()
    if (Object.keys(body).length === 0) {
      setediting(false)
      setnoteKind('good')
      setnote('Nothing was changed.')
      return
    }

    // Changing who or where a facility is means an admin has to approve it again: ask first
    const identityChanged = ['name', 'state', 'city', 'address'].some((key) => key in body)
    if (isFacility && account.approved && identityChanged) {
      setpendingBody(body)
      return
    }
    doSave(body)
  }

  const doSave = async (body) => {
    setpendingBody(null)
    setsaving(true)
    setnote('')
    try {
      const response = await api.patch('/account', body)
      const updated = response.data.account
      setaccount(updated)
      setediting(false)
      seterrors({})
      // Keep the name (and approval) in the rest of the site up to date
      if (user && setuser) {
        setuser(updated.role === 'facility' ? { ...user, name: updated.name, approved: updated.approved } : { ...user, name: updated.name })
      }
      setnoteKind('good')
      setnote(
        response.data.needsReapproval
          ? 'Saved. Your facility must be approved again before it shows in searches.'
          : 'Changes saved.'
      )
    } catch (err) {
      const status = err.response ? err.response.status : 0
      const data = (err.response && err.response.data) || {}
      setnoteKind('bad')
      if (status === 400 && Array.isArray(data.details)) {
        // The backend named the boxes it did not like
        const fromBackend = {}
        data.details.forEach((detail) => {
          const key = String(detail.field).split('.')[0]
          if (!fromBackend[key]) fromBackend[key] = detail.message
        })
        seterrors(fromBackend)
        setnote('Please fix the highlighted boxes.')
      } else if (status === 429) {
        setnote('Too many attempts. Please try again later.')
      } else {
        setnote('Something went wrong. Check your internet connection and try again.')
      }
    }
    setsaving(false)
  }

  // ---- what is on the screen ----
  const states = locations.map((item) => item.state)
  const chosenState = shown ? locations.find((item) => item.state === shown.state) : null
  const cities = chosenState ? chosenState.cities : []

  return (
    <div className='accountPart accountInfo'>
      <section className='accountCard'>
        <div className='accountCardHead'>
          <div className='accountCardHeadText'>
            <h2 className='accountCardTitle'>General Information</h2>
            {status === 'done' && (
              <p className='accountCardSub'>
                {account.createdAt && !isFacility && <span>Joined {formatDay(account.createdAt)}</span>}
                {isFacility && account.approved && (
                  <span className='accountCardSub accountApprovalOn'>
                    Approved on {formatDay(account.approvedAt)}
                  </span>
                )}
                {isFacility && !account.approved && (
                  <span className='accountCardSub accountApprovalWait'>
                    Waiting for approval
                  </span>
                )}
              </p>
            )}
          </div>
          {status === 'done' && !editing && (
            <button
              className='accountIconBtn'
              type='button'
              title='Edit information'
              aria-label='Edit information'
              onClick={startEdit}
            >
              <FaPencil />
            </button>
          )}
        </div>

        <div className='accountCardBody'>
          <ListStates status={status} onRetry={load} failedText='We could not load your account.'>
            {account && (
              <form className='accountForm' onSubmit={(e) => e.preventDefault()} noValidate>
                {isFacility && <h3 className='accountSection'>Basic info</h3>}
                <div className='accountGrid'>
                  <div className='accountSpan2'>
                    <AccountField
                      label={isFacility ? 'Facility name' : 'Full name'}
                      name='name'
                      value={shown.name}
                      onChange={change('name')}
                      readOnly={!editing}
                      error={errors.name}
                      autoComplete='name'
                    />
                    <button className='accountLinkBtn' type='button' onClick={() => setpasswordOpen(true)}>
                      Change password?
                    </button>
                  </div>

                  <div className='accountFlex'>
                    <div className='accountSpan2'>
                      <AccountField
                        label='Email'
                        name='email'
                        value={account.email}
                        readOnly
                        hint="Your email can't be changed"
                      />
                    </div>
                    <div className='accountSpan2'>
                      <AccountField
                        label='Phone number'
                        name='phone'
                        type='tel'
                        value={shown.phone}
                        onChange={change('phone')}
                        readOnly={!editing}
                        error={errors.phone}
                        autoComplete='tel'
                      />
                    </div>
                  </div>

                  <div className='accountFlex'>
                    <AccountSelect
                      label='State'
                      name='state'
                      value={shown.state}
                      onChange={changeState}
                      options={states}
                      disabled={!editing}
                      error={errors.state}
                    />
                    <AccountSelect
                      label='City'
                      name='city'
                      value={shown.city}
                      onChange={change('city')}
                      options={cities}
                      disabled={!editing || !shown.state}
                      error={errors.city}
                    />
                  </div>
                </div>

                {isFacility && (
                  <>
                    <h3 className='accountSection'>Facility details</h3>
                    <AccountField
                      label='Address'
                      name='address'
                      value={shown.address}
                      onChange={change('address')}
                      readOnly={!editing}
                      error={errors.address}
                      autoComplete='street-address'
                    />

                    <h3 className='accountSection'>Blood components handled</h3>
                    <div className='accountChecks'>
                      {componentOptions.map((option) => (
                        <label className='accountCheckRow' key={option.value}>
                          <input
                            type='checkbox'
                            checked={shown.componentsHandled.includes(option.value)}
                            onChange={() => toggleComponent(option.value)}
                            disabled={!editing}
                          />
                          <span>{option.label}</span>
                        </label>
                      ))}
                    </div>
                    {errors.componentsHandled && <p className='accountError'>{errors.componentsHandled}</p>}

                    <h3 className='accountSection'>Stock available</h3>
                    <BloodPicker
                      components={shown.componentsHandled}
                      entries={shown.stockAvailable}
                      editing={editing}
                      onToggle={toggleBlood('stockAvailable')}
                      error={errors.stockAvailable}
                    />

                    <h3 className='accountSection'>Donation needs</h3>
                    <BloodPicker
                      components={shown.componentsHandled}
                      entries={shown.donationNeeds}
                      editing={editing}
                      onToggle={toggleBlood('donationNeeds')}
                      error={errors.donationNeeds}
                    />

                    <h3 className='accountSection'>Schedule</h3>
                    <p className='accountLabel'>Open days</p>
                    <div className='accountChips'>
                      {weekDays.map((day) => {
                        const on = shown.openDays.includes(day.number)
                        return (
                          <button
                            key={day.number}
                            type='button'
                            className={on ? 'accountChip accountChipOn' : 'accountChip'}
                            onClick={() => toggleDay(day.number)}
                            disabled={!editing}
                            aria-pressed={on}
                            aria-label={day.full}
                          >
                            {day.short}
                          </button>
                        )
                      })}
                    </div>
                    <p className='accountHint'>Donation bookings are closed if no day is switched on.</p>
                    {errors.openDays && <p className='accountError'>{errors.openDays}</p>}

                    <div className='accountGrid accountLimitRow'>
                      <AccountField
                        label='Most people per day'
                        name='dailyLimit'
                        type='number'
                        min='1'
                        value={shown.dailyLimit}
                        onChange={change('dailyLimit')}
                        readOnly={!editing}
                        disabled={editing && shown.noLimit}
                        placeholder='No limit'
                        error={errors.dailyLimit}
                      />
                      <label className='accountCheckRow accountNoLimit'>
                        <input
                          type='checkbox'
                          checked={shown.noLimit}
                          onChange={(e) => {
                            setform({ ...form, noLimit: e.target.checked, dailyLimit: e.target.checked ? '' : form.dailyLimit })
                            seterrors({ ...errors, dailyLimit: '' })
                          }}
                          disabled={!editing}
                        />
                        <span>No limit</span>
                      </label>
                    </div>

                    <p className='accountLabel'>Closed dates</p>
                    {editing && (
                      <div className='accountDateAdd'>
                        <AccountField
                          label='Add a closed date'
                          name='newDate'
                          type='date'
                          min={todayText()}
                          value={form.newDate}
                          onChange={change('newDate')}
                        />
                        <button className='accountButton accountButtonGhost accountDateBtn' type='button' onClick={addClosedDate}>
                          <FaPlus /> Add
                        </button>
                      </div>
                    )}
                    {shown.closedDates.length === 0 ? (
                      <p className='accountHint'>No closed dates.</p>
                    ) : (
                      <ul className='accountDates'>
                        {shown.closedDates.map((date) => (
                          <li className='accountDateChip' key={date}>
                            {formatDay(date)}
                            {editing && (
                              <button
                                className='accountDateRemove'
                                type='button'
                                onClick={() => removeClosedDate(date)}
                                aria-label={`Remove ${formatDay(date)}`}
                              >
                                <FaXmark />
                              </button>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                    {errors.closedDates && <p className='accountError'>{errors.closedDates}</p>}
                  </>
                )}
              </form>
            )}
          </ListStates>
        </div>
      </section>

      {/* Under the card: Save and Cancel while editing, otherwise Log out and Delete account */}
      {status === 'done' && (
        <div className='accountActions'>
          <AccountNote text={note} kind={noteKind} />
          <div className='accountActionRow'>
            {editing ? (
              <>
                <button className='accountButton accountButtonGhost' type='button' onClick={cancelEdit} disabled={saving}>
                  Cancel
                </button>
                <button className='accountButton accountButtonSafe' type='button' onClick={startSave} disabled={saving}>
                  {saving ? 'Saving...' : 'Save changes'}
                </button>
              </>
            ) : (
              <>
                <button className='accountButton accountButtonGhost' type='button' onClick={logout}>
                  <FaRightFromBracket /> Log out
                </button>
                <button className='accountButton accountButtonDanger' type='button' onClick={() => setdeleteOpen(true)}>
                  <FaTrashCan /> Delete account
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {passwordOpen && <ChangePasswordModal onClose={() => setpasswordOpen(false)} />}
      {deleteOpen && <DeleteAccountModal onClose={() => setdeleteOpen(false)} />}

      {/* A facility changing its name, state, city or address must be approved again */}
      {pendingBody && (
        <AccountModal title='Approval needed again' onClose={() => setpendingBody(null)}>
          <p className='accountModalText'>
            Changing your facility&apos;s name, state, city or address means an admin has to approve it again.
            Until then it will not show in searches and cannot receive bookings.
          </p>
          <div className='accountModalButtons'>
            <button className='accountButton accountButtonGhost' type='button' onClick={() => setpendingBody(null)}>
              Cancel
            </button>
            <button className='accountButton accountButtonSafe' type='button' onClick={() => doSave(pendingBody)}>
              Continue and save
            </button>
          </div>
        </AccountModal>
      )}
    </div>
  )
}

export default AccountInfo
