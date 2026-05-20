import type { Admin, Instructor } from "@/types/people"

export const DRIVE_CITY_LOGO_URL =
  "https://www.fahrschule-drivecity.de/wp-content/uploads/go-x/u/ed7ddb57-bd67-4ee8-b0ed-3e407a4a225f/image-911x326.png"

const AUTH_SESSION_KEY = "drivecity-auth-session"

export type AuthSession = {
  loginId: string
  firstName: string
  lastName: string
  accountType: "instructor" | "admin"
  instructorId?: string
}

export function isAdminSession(session: AuthSession): boolean {
  return session.accountType === "admin"
}

export function getSessionInstructorId(
  session: AuthSession,
  instructors: Instructor[]
): string | null {
  if (session.accountType !== "instructor") {
    return null
  }

  if (session.instructorId) {
    return session.instructorId
  }

  const instructor = instructors.find(
    (account) => account.loginId.toLowerCase() === session.loginId.toLowerCase()
  )

  return instructor?.id ?? null
}

export function authenticate(
  loginId: string,
  password: string,
  instructors: Instructor[],
  admins: Admin[]
): AuthSession | null {
  const normalizedLoginId = loginId.trim().toLowerCase()

  const instructor = instructors.find(
    (account) =>
      account.loginId.toLowerCase() === normalizedLoginId &&
      account.password === password &&
      account.status === "active"
  )

  if (instructor) {
    return {
      loginId: instructor.loginId,
      firstName: instructor.firstName,
      lastName: instructor.lastName,
      accountType: "instructor",
      instructorId: instructor.id,
    }
  }

  const admin = admins.find(
    (account) =>
      account.loginId.toLowerCase() === normalizedLoginId &&
      account.password === password &&
      account.status === "active"
  )

  if (admin) {
    return {
      loginId: admin.loginId,
      firstName: admin.firstName,
      lastName: admin.lastName,
      accountType: "admin",
    }
  }

  return null
}

export function loadAuthSession(): AuthSession | null {
  try {
    const raw = sessionStorage.getItem(AUTH_SESSION_KEY)
    if (!raw) {
      return null
    }
    return JSON.parse(raw) as AuthSession
  } catch {
    return null
  }
}

export function saveAuthSession(session: AuthSession) {
  sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session))
}

export function clearAuthSession() {
  sessionStorage.removeItem(AUTH_SESSION_KEY)
}
