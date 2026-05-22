import { getInitials } from "@/lib/avatars"
import {
  formatHourValue,
  instructorBackgroundColor,
  instructorBorderColor,
  CALENDAR_END_HOUR,
  CALENDAR_START_HOUR,
} from "@/lib/calendar"
import {
  CALENDAR_FILTER_ALL,
  type CalendarBookingFilters,
  type ResolvedBooking,
} from "@/lib/calendar-bookings"
import type { InstructorVacation } from "@/types/classes"
import type { Instructor } from "@/types/people"

export function filterVacations(
  vacations: InstructorVacation[],
  filters: CalendarBookingFilters
): InstructorVacation[] {
  const instructorId =
    filters.instructorId === CALENDAR_FILTER_ALL ? null : filters.instructorId

  if (filters.studentId !== CALENDAR_FILTER_ALL) {
    return []
  }

  if (!instructorId) {
    return vacations
  }

  return vacations.filter((vacation) => vacation.instructorId === instructorId)
}

export type VacationSpanLayout = {
  vacation: ResolvedBooking
  startColumn: number
  endColumn: number
  row: number
}

export function resolveVacations(
  vacations: InstructorVacation[],
  instructors: Instructor[]
): ResolvedBooking[] {
  return vacations.flatMap((vacation) => {
    const instructor = instructors.find(
      (item) => item.id === vacation.instructorId
    )

    if (!instructor) {
      return []
    }

    const instructorName = `${instructor.firstName} ${instructor.lastName}`

    return [
      {
        id: vacation.id,
        vacationId: vacation.id,
        kind: "vacation" as const,
        startDate: vacation.startDate,
        endDate: vacation.endDate,
        studentName: "Vacation",
        instructorId: instructor.id,
        instructorName,
        instructorInitials: getInitials(
          instructor.firstName,
          instructor.lastName
        ),
        classType: "fahruebungsstunde" as const,
        vehicleType: "manual" as const,
        startTime: vacation.startTime,
        endTime: vacation.endTime,
        date: vacation.startDate,
        status: "scheduled" as const,
        backgroundColor: instructorBackgroundColor(instructor.defaultColor),
        accentColor: instructorBorderColor(instructor.defaultColor),
      },
    ]
  })
}

export function getVacationsInRange(
  bookings: ResolvedBooking[],
  dateKeys: string[]
): ResolvedBooking[] {
  if (dateKeys.length === 0) {
    return []
  }

  const rangeStart = dateKeys[0]
  const rangeEnd = dateKeys[dateKeys.length - 1]

  return bookings
    .filter(
      (booking) =>
        booking.kind === "vacation" &&
        booking.startDate &&
        booking.endDate &&
        booking.startDate <= rangeEnd &&
        booking.endDate >= rangeStart
    )
    .sort((a, b) => a.instructorName.localeCompare(b.instructorName))
}

function getVacationSpanLayout(
  vacation: ResolvedBooking,
  dateKeys: string[]
): Omit<VacationSpanLayout, "row"> | null {
  if (!vacation.startDate || !vacation.endDate) {
    return null
  }

  const visibleStart =
    vacation.startDate < dateKeys[0] ? dateKeys[0] : vacation.startDate
  const visibleEnd =
    vacation.endDate > dateKeys[dateKeys.length - 1]
      ? dateKeys[dateKeys.length - 1]
      : vacation.endDate

  if (visibleStart > visibleEnd) {
    return null
  }

  const startColumn = dateKeys.indexOf(visibleStart)
  const endColumn = dateKeys.indexOf(visibleEnd)

  if (startColumn === -1 || endColumn === -1) {
    return null
  }

  return { vacation, startColumn, endColumn }
}

export function layoutVacationSpans(
  bookings: ResolvedBooking[],
  dateKeys: string[]
): VacationSpanLayout[] {
  const vacations = getVacationsInRange(bookings, dateKeys)
  const spans = vacations
    .map((vacation) => getVacationSpanLayout(vacation, dateKeys))
    .filter((span): span is Omit<VacationSpanLayout, "row"> => span !== null)

  const rows: Array<Omit<VacationSpanLayout, "row">>[] = []

  for (const span of spans) {
    let placed = false

    for (const row of rows) {
      const overlaps = row.some(
        (existing) =>
          span.startColumn <= existing.endColumn &&
          span.endColumn >= existing.startColumn
      )

      if (!overlaps) {
        row.push(span)
        placed = true
        break
      }
    }

    if (!placed) {
      rows.push([span])
    }
  }

  return rows.flatMap((row, rowIndex) =>
    row.map((span) => ({
      ...span,
      row: rowIndex,
    }))
  )
}

export function getVacationCalendarEntryId(
  vacationId: string,
  dateKey: string
) {
  return `${vacationId}:${dateKey}`
}

export function parseVacationCalendarEntryId(entryId: string) {
  const separatorIndex = entryId.indexOf(":")

  if (separatorIndex === -1) {
    return { vacationId: entryId, dateKey: null }
  }

  return {
    vacationId: entryId.slice(0, separatorIndex),
    dateKey: entryId.slice(separatorIndex + 1),
  }
}

export function isAllDayVacation(startTime: string, endTime: string) {
  const defaultAllDayStart = formatHourValue({ hour: CALENDAR_START_HOUR, minute: 0 })
  const defaultAllDayEnd = formatHourValue({ hour: CALENDAR_END_HOUR, minute: 0 })

  return startTime === defaultAllDayStart && endTime === defaultAllDayEnd
}
