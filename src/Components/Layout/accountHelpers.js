// Small things shared by the account components

// ---- Numbers you may want to change ----
// How many rows show on one page of Request history and Notifications
export const PAGE_SIZE = 20
// How many rows are asked for at once when exporting (the backend allows at most 50)
export const EXPORT_PAGE_SIZE = 50
// How many pages are asked for at the same time when exporting
const EXPORT_AT_ONCE = 5

// The blood components (the value is what the backend uses)
export const componentOptions = [
  { value: 'whole_blood', label: 'Whole Blood' },
  { value: 'red_cells', label: 'Red Blood Cells' },
  { value: 'white_cells', label: 'White Blood Cells' },
  { value: 'platelets', label: 'Platelets' },
  { value: 'plasma', label: 'Plasma' },
]

export const componentLabel = (value) => {
  const found = componentOptions.find((option) => option.value === value)
  return found ? found.label : String(value).replace(/_/g, ' ')
}

// The 8 blood types: A+, A-, B+, B-, AB+, AB-, O+, O-
export const bloodTypes = ['A', 'B', 'AB', 'O'].flatMap((group) => ['+', '-'].map((rh) => ({ group, rh })))

export const bloodTypeLabel = (type) => `${type.group}${type.rh}`

// 1 = Monday ... 7 = Sunday (the backend counts the days this way)
export const weekDays = [
  { number: 1, short: 'Mon', full: 'Monday' },
  { number: 2, short: 'Tue', full: 'Tuesday' },
  { number: 3, short: 'Wed', full: 'Wednesday' },
  { number: 4, short: 'Thu', full: 'Thursday' },
  { number: 5, short: 'Fri', full: 'Friday' },
  { number: 6, short: 'Sat', full: 'Saturday' },
  { number: 7, short: 'Sun', full: 'Sunday' },
]

// ---- Dates ----
const plainDate = /^\d{4}-\d{2}-\d{2}$/

// "2026-12-17" or a full timestamp becomes "17 Dec 2026"
export const formatDay = (text) => {
  if (!text) return ''
  const plain = plainDate.test(text)
  const date = new Date(plain ? `${text}T00:00:00Z` : text)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: plain ? 'UTC' : undefined })
}

// A timestamp becomes "17 Dec 2026, 14:05"
export const formatDateTime = (text) => {
  const date = new Date(text)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

// "2026-03" becomes "March 2026" (or "Mar" for the short version)
export const monthName = (text) =>
  new Date(`${text}-01T00:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })

export const monthShort = (text) =>
  new Date(`${text}-01T00:00:00Z`).toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' })

// Today as YYYY-MM-DD in the person's own time zone (for date pickers)
export const todayText = () => new Date().toLocaleDateString('en-CA')

// ---- Exporting ----
// Gets every page of a list and joins them into one list.
//   path: for example '/bookings'    listKey: the name of the list in the reply, for example 'bookings'
//   keyOf: gives each item a unique key, so repeats are dropped (a booking made while exporting can
//   push an item onto the next page)
export const fetchAllPages = async (api, path, listKey, keyOf) => {
  const first = await api.get(path, { params: { page: 1, limit: EXPORT_PAGE_SIZE } })
  const items = [...first.data[listKey]]
  const pages = Math.ceil(first.data.total / EXPORT_PAGE_SIZE)

  for (let start = 2; start <= pages; start += EXPORT_AT_ONCE) {
    const batch = []
    for (let page = start; page < start + EXPORT_AT_ONCE && page <= pages; page++) {
      batch.push(api.get(path, { params: { page, limit: EXPORT_PAGE_SIZE } }))
    }
    const replies = await Promise.all(batch)
    replies.forEach((reply) => items.push(...reply.data[listKey]))
  }

  const seen = new Set()
  return items.filter((item) => {
    const key = keyOf(item)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
