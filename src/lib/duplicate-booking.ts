import type { BookedClass, ClassStatus } from "@/types/classes"

export type DuplicateBookingForm = {
  studentId: string
  instructorId: string
  date: string
  startTime: string
  endTime: string
  vehicleType: BookedClass["vehicleType"]
  classType: BookedClass["classType"]
  className: string
  notes: string
  examNotes: string
  status: ClassStatus
  color: string
  colorSource: "preset" | "custom"
}

function getCurrentDateTime() {
  const now = new Date()
  const date = now.toISOString().split('T')[0] // YYYY-MM-DD
  const hours = now.getHours().toString().padStart(2, '0')
  const minutes = now.getMinutes().toString().padStart(2, '0')
  const time = `${hours}:${minutes}`
  return { date, time }
}

function addMinutesToTime(time: string, minutes: number): string {
  const [hours, mins] = time.split(':').map(Number)
  const totalMinutes = hours * 60 + mins + minutes
  const newHours = Math.floor(totalMinutes / 60) % 24
  const newMins = totalMinutes % 60
  return `${newHours.toString().padStart(2, '0')}:${newMins.toString().padStart(2, '0')}`
}

function calculateDuration(startTime: string, endTime: string): number {
  const [startHours, startMins] = startTime.split(':').map(Number)
  const [endHours, endMins] = endTime.split(':').map(Number)
  return (endHours * 60 + endMins) - (startHours * 60 + startMins)
}

export function createDuplicateBookingForm(
  booking: BookedClass
): DuplicateBookingForm {
  const { date, time } = getCurrentDateTime()
  const duration = calculateDuration(booking.startTime, booking.endTime)
  const endTime = addMinutesToTime(time, duration)

  const isLegacyTheory =
    booking.classType === "custom" && booking.notes.trim() === "Theorie"

  return {
    studentId: booking.studentId,
    instructorId: booking.instructorId,
    date,
    startTime: time,
    endTime,
    vehicleType: booking.vehicleType,
    classType: isLegacyTheory ? "theory" : booking.classType,
    className: booking.className || "",
    notes: booking.notes,
    examNotes: "",
    status: "scheduled",
    color: booking.color,
    colorSource: "preset",
  }
}
