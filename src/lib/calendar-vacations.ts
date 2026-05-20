import { getInitials } from "@/lib/avatars"
import {
  addDays,
  formatHourValue,
  instructorBackgroundColor,
  instructorBorderColor,
  toDateKey,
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

function getVacationDateKeys(vacation: InstructorVacation) {
  const dates: string[] = []
  let current = new Date(`${vacation.startDate}T00:00:00`)
  const end = new Date(`${vacation.endDate}T00:00:00`)

  while (current <= end) {
    dates.push(toDateKey(current))
    current = addDays(current, 1)
  }

  return dates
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

    return getVacationDateKeys(vacation).map((dateKey) => ({
      id: `${vacation.id}:${dateKey}`,
      vacationId: vacation.id,
      kind: "vacation" as const,
      studentName: "Vacation",
      instructorId: instructor.id,
      instructorName,
      instructorInitials: getInitials(instructor.firstName, instructor.lastName),
      classType: "driving-hour" as const,
      vehicleType: "manual" as const,
      startTime: vacation.startTime,
      endTime: vacation.endTime,
      date: dateKey,
      status: "scheduled" as const,
      backgroundColor: instructorBackgroundColor(instructor.defaultColor),
      accentColor: instructorBorderColor(instructor.defaultColor),
    }))
  })
}

export function getVacationCalendarEntryId(vacationId: string, dateKey: string) {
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
  const defaultAllDayStart = formatHourValue(CALENDAR_START_HOUR)
  const defaultAllDayEnd = formatHourValue(CALENDAR_END_HOUR)

  return startTime === defaultAllDayStart && endTime === defaultAllDayEnd
}
