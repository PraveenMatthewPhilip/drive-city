export function timeToMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number)
  return hours * 60 + minutes
}

export function startOfWeek(date: Date) {
  const result = new Date(date)
  const day = result.getDay()
  const diff = day === 0 ? -6 : 1 - day
  result.setDate(result.getDate() + diff)
  result.setHours(0, 0, 0, 0)
  return result
}

export function startOfMonth(date: Date) {
  const result = new Date(date)
  result.setDate(1)
  result.setHours(0, 0, 0, 0)
  return result
}

export function startOfDay(date: Date) {
  const result = new Date(date)
  result.setHours(0, 0, 0, 0)
  return result
}

export function addMonths(date: Date, months: number) {
  const result = new Date(date)
  result.setMonth(result.getMonth() + months)
  return result
}

export function addDays(date: Date, days: number) {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

export function toDateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function parseDateKey(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number)
  return new Date(year, month - 1, day)
}

export function isSameDay(a: Date, b: Date) {
  return toDateKey(a) === toDateKey(b)
}

export function formatWeekRange(weekStart: Date, locale = "de-DE") {
  const weekEnd = addDays(weekStart, 6)
  const startLabel = new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
  }).format(weekStart)
  const endLabel = new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(weekEnd)

  return `${startLabel} – ${endLabel}`
}

export function formatDayLabel(date: Date, locale = "de-DE") {
  return new Intl.DateTimeFormat(locale, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date)
}

export function formatMonthLabel(date: Date, locale = "de-DE") {
  return new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
  }).format(date)
}

export function getMonthCalendarDays(monthDate: Date) {
  const monthStart = startOfMonth(monthDate)
  const gridStart = startOfWeek(monthStart)

  return Array.from({ length: 42 }, (_, index) => addDays(gridStart, index))
}

export function isSameMonth(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
  )
}

export function formatCalendarTime(startTime: string, endTime: string) {
  return `${startTime} - ${endTime}`
}

export function instructorBackgroundColor(color: string) {
  return `color-mix(in srgb, ${color} var(--booking-tint-ratio), var(--card))`
}

export function instructorBorderColor(color: string) {
  return `color-mix(in srgb, ${color} var(--booking-border-ratio), var(--card))`
}

export const CALENDAR_START_HOUR = 0
export const CALENDAR_END_HOUR = 24
export const CALENDAR_HOUR_HEIGHT = 64
export const CALENDAR_TIME_INTERVAL = 30 // minutes
export const CALENDAR_TIME_COLUMN_WIDTH = 64
export const CALENDAR_BOOKING_INSET = 4
export const CALENDAR_BOOKING_VERTICAL_GAP = 4
export const CALENDAR_BOOKING_GAP = 2
export const CALENDAR_CARD_NAME_TEXT_CLASS = "text-[11px]"
export const CALENDAR_CARD_META_TEXT_CLASS = "text-[10px]"

export function getCalendarHours(intervalMinutes: number = CALENDAR_TIME_INTERVAL) {
  const totalMinutes = (CALENDAR_END_HOUR - CALENDAR_START_HOUR) * 60
  const intervalCount = totalMinutes / intervalMinutes
  return Array.from({ length: intervalCount }, (_, index) => {
    const minutes = index * intervalMinutes
    const hour = CALENDAR_START_HOUR + Math.floor(minutes / 60)
    const minute = minutes % 60
    return { hour, minute }
  })
}

export function getCalendarGridHeight(intervalMinutes: number = CALENDAR_TIME_INTERVAL) {
  return getCalendarHours(intervalMinutes).length * CALENDAR_HOUR_HEIGHT
}

export function getTimeGridTemplateColumns(dayCount: number) {
  if (dayCount === 1) {
    return `${CALENDAR_TIME_COLUMN_WIDTH}px minmax(0, 1fr)`
  }

  return `${CALENDAR_TIME_COLUMN_WIDTH}px repeat(${dayCount}, minmax(0, 1fr))`
}

export function getBookingPosition(startTime: string, endTime: string) {
  const startMinutes = timeToMinutes(startTime)
  const endMinutes = timeToMinutes(endTime)
  const gridStartMinutes = CALENDAR_START_HOUR * 60
  const gridEndMinutes = CALENDAR_END_HOUR * 60

  const top =
    ((startMinutes - gridStartMinutes) / 60) * CALENDAR_HOUR_HEIGHT
  const height =
    ((endMinutes - startMinutes) / 60) * CALENDAR_HOUR_HEIGHT

  const clampedTop = Math.max(0, top)
  const maxHeight =
    ((gridEndMinutes - gridStartMinutes) / 60) * CALENDAR_HOUR_HEIGHT -
    clampedTop

  return {
    top: clampedTop,
    height: Math.min(height, maxHeight),
  }
}

export function formatHourLabel(timeSlot: { hour: number; minute: number }) {
  const { hour, minute } = timeSlot
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "numeric",
    hour12: true,
  }).format(new Date(2000, 0, 1, hour, minute))
}

export function formatHourValue(timeSlot: { hour: number; minute: number }) {
  const { hour, minute } = timeSlot
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`
}

export function addMinutesToTime(time: string, minutes: number) {
  const totalMinutes = timeToMinutes(time) + minutes
  const hours = Math.floor(totalMinutes / 60)
  const mins = totalMinutes % 60
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`
}
