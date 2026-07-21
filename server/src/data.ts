// In-memory data store — seeded with sample data

export type ClassStatus = "scheduled" | "completed" | "cancelled"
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

export type PersonStatus = "active" | "passed" | "inactive"
export type AccountType = "instructor" | "admin"
export type RegistrationType = "new" | "conversion"
export type LicenseType = string

export interface BookedClass {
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

export interface InstructorVacation {
  id: string
  instructorId: string
  startDate: string
  endDate: string
  startTime: string
  endTime: string
  notes: string
}

export interface Student {
  id: string
  firstName: string
  lastName: string
  status: PersonStatus
  registeredDate: string
  registrationType: RegistrationType
  licenseType: LicenseType
  defaultInstructorId: string | null
}

export interface Instructor {
  id: string
  firstName: string
  lastName: string
  status: PersonStatus
  defaultColor: string
  loginId: string
  password: string
  photoUrl?: string
}

export interface Admin {
  id: string
  firstName: string
  lastName: string
  status: PersonStatus
  loginId: string
  password: string
}

export interface ClassRequirement {
  classType: string
  minimumHours: number
  description: string
}

export interface LicenseTypeOption {
  id: string
  label: string
  requirements?: Partial<Record<RegistrationType, ClassRequirement[]>>
}

export interface ExamLocation {
  id: string
  name: string
  address: string
}

export interface Vehicle {
  id: string
  name: string
  licensePlate: string
  vehicleType: VehicleType
}

// ── Seed data ──

const students: Student[] = [
  {
    id: "1",
    firstName: "Student",
    lastName: "1",
    status: "active",
    registeredDate: "2026-01-12",
    registrationType: "new",
    licenseType: "class-b",
    defaultInstructorId: "1",
  },
  {
    id: "2",
    firstName: "Student",
    lastName: "2",
    status: "passed",
    registeredDate: "2026-02-03",
    registrationType: "conversion",
    licenseType: "class-b197",
    defaultInstructorId: "2",
  },
  {
    id: "3",
    firstName: "Student",
    lastName: "3",
    status: "inactive",
    registeredDate: "2025-11-20",
    registrationType: "new",
    licenseType: "class-b",
    defaultInstructorId: "1",
  },
  {
    id: "4",
    firstName: "Student",
    lastName: "4",
    status: "active",
    registeredDate: "2026-03-08",
    registrationType: "new",
    licenseType: "class-b78",
    defaultInstructorId: "2",
  },
]

const instructors: Instructor[] = [
  {
    id: "1",
    firstName: "Instructor",
    lastName: "1",
    status: "active",
    defaultColor: "#6366f1",
    loginId: "mbrooks",
    password: "drive2026",
  },
  {
    id: "2",
    firstName: "Instructor",
    lastName: "2",
    status: "active",
    defaultColor: "#f43f5e",
    loginId: "spatel",
    password: "drive2026",
  },
  {
    id: "3",
    firstName: "Instructor",
    lastName: "3",
    status: "inactive",
    defaultColor: "#f59e0b",
    loginId: "dnguyen",
    password: "drive2026",
  },
]

const admins: Admin[] = [
  {
    id: "a1",
    firstName: "Jordan",
    lastName: "Lee",
    status: "active",
    loginId: "jlee",
    password: "drive2026",
  },
  {
    id: "a2",
    firstName: "Priya",
    lastName: "Shah",
    status: "active",
    loginId: "pshah",
    password: "drive2026",
  },
]

const bookedClasses: BookedClass[] = [
  // Current week only: 2026-07-20 (Mon) - 2026-07-26 (Sun)
  {
    id: "c1",
    studentId: "1",
    instructorId: "1",
    date: "2026-07-20",
    startTime: "09:00",
    endTime: "10:30",
    status: "completed",
    paid: true,
    vehicleType: "manual",
    vehicleId: "v1",
    classType: "fahruebungsstunde",
    notes: "",
    color: "#6366f1",
  },
  {
    id: "c2",
    studentId: "2",
    instructorId: "1",
    date: "2026-07-21",
    startTime: "08:00",
    endTime: "09:30",
    status: "scheduled",
    paid: false,
    vehicleType: "automatic",
    vehicleId: "v2",
    classType: "autobahnfahrt",
    notes: "First motorway lesson",
    color: "#6366f1",
  },
  {
    id: "c3",
    studentId: "1",
    instructorId: "1",
    date: "2026-07-22",
    startTime: "10:00",
    endTime: "11:30",
    status: "scheduled",
    paid: false,
    vehicleType: "manual",
    vehicleId: "v1",
    classType: "fahruebungsstunde",
    notes: "Parallel parking practice",
    color: "#6366f1",
  },
  {
    id: "c4",
    studentId: "2",
    instructorId: "2",
    date: "2026-07-22",
    startTime: "10:00",
    endTime: "11:30",
    status: "scheduled",
    paid: false,
    vehicleType: "manual",
    vehicleId: "v1",
    classType: "uberlandfahrt",
    notes: "Mock test route",
    color: "#f43f5e",
  },
  {
    id: "c5",
    studentId: "3",
    instructorId: "2",
    date: "2026-07-23",
    startTime: "13:00",
    endTime: "14:30",
    status: "scheduled",
    paid: false,
    vehicleType: "automatic",
    vehicleId: "v2",
    classType: "fahruebungsstunde",
    notes: "",
    color: "#f43f5e",
  },
  {
    id: "c6",
    studentId: "1",
    instructorId: "2",
    date: "2026-07-24",
    startTime: "14:00",
    endTime: "15:30",
    status: "scheduled",
    paid: false,
    vehicleType: "manual",
    vehicleId: "v1",
    classType: "uberlandfahrt",
    notes: "",
    color: "#f43f5e",
  },
  {
    id: "c7",
    studentId: "1",
    instructorId: "1",
    date: "2026-07-25",
    startTime: "08:00",
    endTime: "09:30",
    status: "scheduled",
    paid: false,
    vehicleType: "manual",
    vehicleId: "v1",
    classType: "nachfahrt",
    notes: "",
    color: "#6366f1",
  },
  {
    id: "c8",
    studentId: "3",
    instructorId: "1",
    date: "2026-07-26",
    startTime: "16:00",
    endTime: "17:30",
    status: "cancelled",
    paid: false,
    vehicleType: "manual",
    vehicleId: "v1",
    classType: "fahruebungsstunde",
    notes: "Cancelled by student",
    color: "#6366f1",
  },
  {
    id: "c9",
    studentId: "4",
    instructorId: "2",
    date: "2026-07-20",
    startTime: "09:00",
    endTime: "10:30",
    status: "scheduled",
    paid: true,
    vehicleType: "automatic",
    vehicleId: "v2",
    classType: "fahruebungsstunde",
    notes: "Automatic transmission lesson",
    color: "#f43f5e",
  },
  {
    id: "c10",
    studentId: "4",
    instructorId: "2",
    date: "2026-07-24",
    startTime: "10:00",
    endTime: "11:30",
    status: "scheduled",
    paid: false,
    vehicleType: "automatic",
    vehicleId: "v2",
    classType: "fahruebungsstunde",
    notes: "",
    color: "#f43f5e",
  },
  {
    id: "c11",
    studentId: "1",
    instructorId: "1",
    date: "2026-07-22",
    startTime: "10:00",
    endTime: "11:30",
    status: "scheduled",
    paid: false,
    vehicleType: "manual",
    vehicleId: "v1",
    classType: "fahruebungsstunde",
    notes: "",
    color: "#6366f1",
  },
]

const instructorVacations: InstructorVacation[] = []

const licenseTypes: LicenseTypeOption[] = [
  {
    id: "class-b",
    label: "Class B",
    requirements: {
      new: [
        { classType: "uberlandfahrt", minimumHours: 5, description: "Cross-country driving" },
        { classType: "autobahnfahrt", minimumHours: 4, description: "Autobahn/motorway driving" },
        { classType: "nachfahrt", minimumHours: 3, description: "Night/dusk driving" },
      ],
      conversion: [
        { classType: "uberlandfahrt", minimumHours: 5, description: "Cross-country driving" },
        { classType: "autobahnfahrt", minimumHours: 4, description: "Autobahn/motorway driving" },
        { classType: "nachfahrt", minimumHours: 3, description: "Night/dusk driving" },
      ],
    },
  },
  {
    id: "class-b197",
    label: "Class B197",
    requirements: {
      new: [
        { classType: "uberlandfahrt", minimumHours: 5, description: "Cross-country driving" },
        { classType: "autobahnfahrt", minimumHours: 4, description: "Autobahn/motorway driving" },
        { classType: "nachfahrt", minimumHours: 3, description: "Night/dusk driving" },
        { classType: "manual", minimumHours: 10, description: "Manual transmission training (B197)" },
      ],
      conversion: [
        { classType: "manual", minimumHours: 10, description: "Manual transmission training (B197 conversion)" },
      ],
    },
  },
  {
    id: "class-b78",
    label: "Class B78",
    requirements: {
      new: [
        { classType: "uberlandfahrt", minimumHours: 5, description: "Cross-country driving" },
        { classType: "autobahnfahrt", minimumHours: 4, description: "Autobahn/motorway driving" },
        { classType: "nachfahrt", minimumHours: 3, description: "Night/dusk driving" },
      ],
      conversion: [],
    },
  },
]

const examLocations: ExamLocation[] = [
  { id: "el1", name: "DEKRA Berlin 1", address: "Mollstraße 1, 10178 Berlin" },
  { id: "el2", name: "DEKRA Berlin 2", address: "Landsberger Allee 376, 12681 Berlin" },
  { id: "el3", name: "DEKRA Berlin 3", address: "Germaniastraße 18, 12099 Berlin" },
]

const vehicles: Vehicle[] = [
  { id: "v1", name: "BMW 1", licensePlate: "B-DC 101", vehicleType: "manual" },
  { id: "v2", name: "BMW 2", licensePlate: "B-DC 102", vehicleType: "automatic" },
  { id: "v3", name: "BMW 3", licensePlate: "B-DC 103", vehicleType: "automatic" },
]

// ── Exported store ──

export const db = {
  students,
  instructors,
  admins,
  bookedClasses,
  instructorVacations,
  licenseTypes,
  examLocations,
  vehicles,
  nextId: 100,
}

export function generateId(): string {
  return String(db.nextId++)
}
