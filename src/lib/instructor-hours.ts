import { getInitials } from "@/lib/avatars"
import { addDays, startOfMonth, timeToMinutes, toDateKey } from "@/lib/calendar"
import type { BookedClass } from "@/types/classes"
import type { CalendarViewMode } from "@/types/calendar"
import type { Instructor } from "@/types/people"

export type InstructorHoursSummary = {
  instructorId: string
  name: string
  initials: string
  color: string
  totalMinutes: number
}

export function getDateKeysForCalendarView(
  viewMode: CalendarViewMode,
  focusedDate: Date,
  weekStart: Date
) {
  if (viewMode === "day") {
    return [toDateKey(focusedDate)]
  }

  if (viewMode === "week") {
    return Array.from({ length: 7 }, (_, index) =>
      toDateKey(addDays(weekStart, index))
    )
  }

  const monthStart = startOfMonth(focusedDate)
  const daysInMonth = new Date(
    focusedDate.getFullYear(),
    focusedDate.getMonth() + 1,
    0
  ).getDate()

  return Array.from({ length: daysInMonth }, (_, index) =>
    toDateKey(addDays(monthStart, index))
  )
}

export function getBookingDurationMinutes(booking: BookedClass) {
  return Math.max(
    0,
    timeToMinutes(booking.endTime) - timeToMinutes(booking.startTime)
  )
}

export function getInstructorHoursForPeriod(
  bookedClasses: BookedClass[],
  instructors: Instructor[],
  dateKeys: string[]
): InstructorHoursSummary[] {
  const dateKeySet = new Set(dateKeys)
  const totals = new Map<string, number>()

  bookedClasses.forEach((booking) => {
    if (booking.status === "cancelled" || !dateKeySet.has(booking.date)) {
      return
    }

    totals.set(
      booking.instructorId,
      (totals.get(booking.instructorId) ?? 0) +
        getBookingDurationMinutes(booking)
    )
  })

  return instructors
    .map((instructor) => ({
      instructorId: instructor.id,
      name: `${instructor.firstName} ${instructor.lastName}`,
      initials: getInitials(instructor.firstName, instructor.lastName),
      color: instructor.defaultColor,
      totalMinutes: totals.get(instructor.id) ?? 0,
    }))
    .filter((summary) => summary.totalMinutes > 0)
    .sort((a, b) => {
      if (b.totalMinutes !== a.totalMinutes) {
        return b.totalMinutes - a.totalMinutes
      }

      return a.name.localeCompare(b.name)
    })
}

export function formatDurationHours(totalMinutes: number) {
  const hours = totalMinutes / 60

  if (Number.isInteger(hours)) {
    return `${hours}h`
  }

  return `${hours.toFixed(1)}h`
}
