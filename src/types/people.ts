export type PersonStatus = "active" | "passed" | "inactive"

export type AccountType = "instructor" | "admin"

export type RegistrationType = "new" | "conversion"

export type LicenseType = string

export type LicenseTypeOption = {
  id: LicenseType
  label: string
}

export type Student = {
  id: string
  firstName: string
  lastName: string
  status: PersonStatus
  registeredDate: string
  registrationType: RegistrationType
  licenseType: LicenseType
  defaultInstructorId: string | null
}

export type Instructor = {
  id: string
  firstName: string
  lastName: string
  status: PersonStatus
  defaultColor: string
  loginId: string
  password: string
  photoUrl?: string
}

export type Admin = {
  id: string
  firstName: string
  lastName: string
  status: PersonStatus
  loginId: string
  password: string
}
