export type ClassStatus = "scheduled" | "completed" | "cancelled"

export type ClassStatusFilter = "all" | "scheduled" | "completed"

export type VehicleType = "manual" | "automatic"

export type LessonClassType =
  | "nachfahrt"
  | "autobahnfahrt"
  | "uberlandfahrt"
  | "fahruebungsstunde"
  | "manual"
  | "pruefung"
  | "theory"
  | "custom"

export type BookedClass = {
  id: string
  studentId: string
  instructorId: string
  date: string
  startTime: string
  endTime: string
  status: ClassStatus
  paid: boolean
  vehicleType: VehicleType
  vehicleId?: string
  classType: LessonClassType
  className?: string
  examLocationId?: string
  notes: string
  examNotes?: string
  color: string
}

export type NewBooking = Omit<BookedClass, "id" | "status" | "paid">

export type InstructorVacation = {
  id: string
  instructorId: string
  startDate: string
  endDate: string
  startTime: string
  endTime: string
  notes: string
}
