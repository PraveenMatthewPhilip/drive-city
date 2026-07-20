import type { BookedClass, InstructorVacation, VehicleType } from "@/types/classes"
import type { Admin, Instructor, LicenseTypeOption, Student } from "@/types/people"

const BASE = "/api"

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error((body as { error?: string }).error || res.statusText)
  }
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

// ── Auth ──

export type AuthSessionResponse = {
  loginId: string
  firstName: string
  lastName: string
  accountType: "instructor" | "admin"
  instructorId?: string
  photoUrl?: string
}

export type InstructorAvailability =
  | {
      available: true
      date: string
      startTime: string
      endTime: string
    }
  | {
      available: false
    }

export type BookingConflictValidation =
  | { conflict: true; message: string }
  | { conflict: false }

export const api = {
  // Auth
  login: (loginId: string, password: string) =>
    request<AuthSessionResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ loginId, password }),
    }),

  // Students
  getStudents: () => request<Student[]>("/students"),
  createStudent: (student: Omit<Student, "id">) =>
    request<Student>("/students", {
      method: "POST",
      body: JSON.stringify(student),
    }),
  updateStudent: (student: Student) =>
    request<Student>(`/students/${student.id}`, {
      method: "PUT",
      body: JSON.stringify(student),
    }),

  // Instructors
  getInstructors: () => request<Instructor[]>("/instructors"),
  createInstructor: (instructor: Omit<Instructor, "id">) =>
    request<Instructor>("/instructors", {
      method: "POST",
      body: JSON.stringify(instructor),
    }),
  updateInstructor: (instructor: Instructor) =>
    request<Instructor>(`/instructors/${instructor.id}`, {
      method: "PUT",
      body: JSON.stringify(instructor),
    }),

  // Admins
  getAdmins: () => request<Admin[]>("/admins"),
  createAdmin: (admin: Omit<Admin, "id">) =>
    request<Admin>("/admins", {
      method: "POST",
      body: JSON.stringify(admin),
    }),
  updateAdmin: (admin: Admin) =>
    request<Admin>(`/admins/${admin.id}`, {
      method: "PUT",
      body: JSON.stringify(admin),
    }),

  // Bookings
  getBookings: () => request<BookedClass[]>("/bookings"),
  getInstructorAvailability: (instructorId: string, duration: number) =>
    request<InstructorAvailability>(
      `/bookings/availability/${instructorId}?duration=${duration}`
    ),
  validateBooking: (booking: Omit<BookedClass, "id">, excludeId?: string) =>
    request<BookingConflictValidation>("/bookings/validate", {
      method: "POST",
      body: JSON.stringify({ booking, excludeId }),
    }),
  createBooking: (booking: Omit<BookedClass, "id">) =>
    request<BookedClass>("/bookings", {
      method: "POST",
      body: JSON.stringify(booking),
    }),
  updateBooking: (booking: BookedClass) =>
    request<BookedClass>(`/bookings/${booking.id}`, {
      method: "PUT",
      body: JSON.stringify(booking),
    }),
  deleteBooking: (id: string) =>
    request<void>(`/bookings/${id}`, { method: "DELETE" }),

  // Vacations
  getVacations: () => request<InstructorVacation[]>("/vacations"),
  createVacation: (vacation: Omit<InstructorVacation, "id">) =>
    request<InstructorVacation>("/vacations", {
      method: "POST",
      body: JSON.stringify(vacation),
    }),
  updateVacation: (vacation: InstructorVacation) =>
    request<InstructorVacation>(`/vacations/${vacation.id}`, {
      method: "PUT",
      body: JSON.stringify(vacation),
    }),
  deleteVacation: (id: string) =>
    request<void>(`/vacations/${id}`, { method: "DELETE" }),

  // Settings
  getLicenseTypes: () => request<LicenseTypeOption[]>("/settings/license-types"),
  updateLicenseTypes: (types: LicenseTypeOption[]) =>
    request<LicenseTypeOption[]>("/settings/license-types", {
      method: "PUT",
      body: JSON.stringify(types),
    }),

  getExamLocations: () =>
    request<{ id: string; name: string; address: string }[]>(
      "/settings/exam-locations"
    ),
  updateExamLocations: (
    locations: { id: string; name: string; address: string }[]
  ) =>
    request<{ id: string; name: string; address: string }[]>(
      "/settings/exam-locations",
      { method: "PUT", body: JSON.stringify(locations) }
    ),

  getVehicles: () =>
    request<{ id: string; name: string; licensePlate: string; vehicleType: VehicleType }[]>(
      "/settings/vehicles"
    ),
  updateVehicles: (
    vehicles: { id: string; name: string; licensePlate: string; vehicleType: VehicleType }[]
  ) =>
    request<{ id: string; name: string; licensePlate: string; vehicleType: VehicleType }[]>(
      "/settings/vehicles",
      { method: "PUT", body: JSON.stringify(vehicles) }
    ),
}
