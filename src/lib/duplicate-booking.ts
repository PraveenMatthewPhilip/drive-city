import type { BookedClass, ClassStatus } from "@/types/classes"

export type DuplicateBookingForm = {
  studentId: string
  instructorId: string
  date: string
  startTime: string
  endTime: string
  vehicleType: BookedClass["vehicleType"]
  classType: BookedClass["classType"]
  notes: string
  examNotes: string
  status: ClassStatus
  color: string
  colorSource: "preset" | "custom"
}

export function createDuplicateBookingForm(
  booking: BookedClass
): DuplicateBookingForm {
  return {
    studentId: booking.studentId,
    instructorId: booking.instructorId,
    date: "",
    startTime: "",
    endTime: "",
    vehicleType: booking.vehicleType,
    classType: booking.classType,
    notes: booking.notes,
    examNotes: "",
    status: "scheduled",
    color: booking.color,
    colorSource: "preset",
  }
}
