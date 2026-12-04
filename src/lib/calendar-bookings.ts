import { getInitials } from "@/lib/avatars"
import { instructorBorderColor } from "@/lib/calendar"
import { formatLessonClassType } from "@/lib/format"
import type { BookedClass, VehicleType } from "@/types/classes"
import type { Instructor, Student } from "@/types/people"

export type ResolvedBooking = {
  id: string
  kind: "class" | "vacation"
  vacationId?: string
  startDate?: string
  endDate?: string
  studentId?: string
  studentName: string
  instructorId: string
  instructorName: string
  instructorInitials: string
  instructorPhotoUrl?: string
  classType: BookedClass["classType"]
  vehicleType: BookedClass["vehicleType"]
  vehicleName: string
  startTime: string
  endTime: string
  date: string
  status: BookedClass["status"]
  paid: BookedClass["paid"]
  accentColor: string
}

export const CALENDAR_FILTER_ALL = "all"

export type CalendarBookingFilters = {
  instructorId: string
  studentId: string
  vehicleId: string
}

export function hasActiveCalendarFilters(filters: CalendarBookingFilters) {
  return (
    filters.instructorId !== CALENDAR_FILTER_ALL ||
    filters.studentId !== CALENDAR_FILTER_ALL ||
    filters.vehicleId !== CALENDAR_FILTER_ALL
  )
}

export const defaultCalendarFilters: CalendarBookingFilters = {
  instructorId: CALENDAR_FILTER_ALL,
  studentId: CALENDAR_FILTER_ALL,
  vehicleId: CALENDAR_FILTER_ALL,
}

export function filterBookedClasses(
  bookedClasses: BookedClass[],
  filters: CalendarBookingFilters
): BookedClass[] {
  const instructorId =
    filters.instructorId === CALENDAR_FILTER_ALL ? null : filters.instructorId
  const studentId =
    filters.studentId === CALENDAR_FILTER_ALL ? null : filters.studentId
  const vehicleId =
    filters.vehicleId === CALENDAR_FILTER_ALL ? null : filters.vehicleId

  if (!instructorId && !studentId && !vehicleId) {
    return bookedClasses
  }

  return bookedClasses.filter((booking) => {
    if (instructorId && booking.instructorId !== instructorId) {
      return false
    }

    if (studentId && booking.studentId !== studentId) {
      return false
    }

    if (vehicleId && booking.vehicleId !== vehicleId) {
      return false
    }

    return true
  })
}

export function resolveBookings(
  bookedClasses: BookedClass[],
  students: Student[],
  instructors: Instructor[],
  vehicles: { id: string; name: string; licensePlate: string; vehicleType: VehicleType }[] = []
): ResolvedBooking[] {
  return bookedClasses.flatMap((booking) => {
    if (booking.status === "cancelled") {
      return []
    }

    const student = booking.studentId
      ? students.find((item) => item.id === booking.studentId)
      : undefined
    const instructor = instructors.find(
      (item) => item.id === booking.instructorId
    )
    const vehicle = booking.vehicleId
      ? vehicles.find((item) => item.id === booking.vehicleId)
      : undefined

    if (!instructor) {
      return []
    }

    const isClassNameType =
      booking.classType === "theory" || booking.classType === "custom"
    const classDisplayName =
      booking.classType === "theory"
        ? booking.className || formatLessonClassType("theory")
        : booking.className || formatLessonClassType("custom")

    return [
      {
        id: booking.id,
        kind: "class" as const,
        studentId: student?.id,
        studentName: isClassNameType
          ? classDisplayName
          : student
            ? `${student.firstName} ${student.lastName}`
            : booking.notes.trim() || formatLessonClassType(booking.classType),
        instructorId: instructor.id,
        instructorName: `${instructor.firstName} ${instructor.lastName}`,
        instructorInitials: getInitials(
          instructor.firstName,
          instructor.lastName
        ),
        instructorPhotoUrl: instructor.photoUrl,
        classType: booking.classType,
        vehicleType: booking.vehicleType,
        vehicleName: vehicle?.name ?? "",
        startTime: booking.startTime,
        endTime: booking.endTime,
        date: booking.date,
        status: booking.status,
        paid: booking.paid,
        accentColor: instructorBorderColor(
          booking.classType === "pruefung" ? "#15803d" : instructor.defaultColor
        ),
      },
    ]
  })
}

export function getBookingsForDate(
  bookings: ResolvedBooking[],
  dateKey: string
) {
  return getClassesForDate(bookings, dateKey)
}

export function getClassesForDate(
  bookings: ResolvedBooking[],
  dateKey: string
) {
  return bookings
    .filter((booking) => booking.date === dateKey && booking.kind === "class")
    .sort((a, b) => a.startTime.localeCompare(b.startTime))
}

function vacationIncludesDate(booking: ResolvedBooking, dateKey: string) {
  if (booking.startDate && booking.endDate) {
    return dateKey >= booking.startDate && dateKey <= booking.endDate
  }

  return booking.date === dateKey
}

export function getVacationsForDate(
  bookings: ResolvedBooking[],
  dateKey: string
) {
  return bookings
    .filter(
      (booking) =>
        booking.kind === "vacation" && vacationIncludesDate(booking, dateKey)
    )
    .sort((a, b) => a.instructorName.localeCompare(b.instructorName))
}
