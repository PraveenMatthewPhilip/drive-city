import { useEffect, useMemo, useState } from "react"

import { AccountsView } from "@/components/accounts/accounts-view"
import { LoginPage } from "@/components/auth/login-page"
import { AppLayout, type NavItem } from "@/components/app-layout"
import { CalendarView } from "@/components/calendar/calendar-view"
import { InstructorDetailView } from "@/components/instructors/instructor-detail-view"
import { MyProfileView } from "@/components/profile/my-profile-view"
import { SettingsView } from "@/components/settings/settings-view"
import { StudentDetailView } from "@/components/students/student-detail-view"
import { StudentsView } from "@/components/students/students-view"
import { api } from "@/lib/api"
import {
  clearAuthSession,
  getSessionInstructorId,
  isAdminSession,
  loadAuthSession,
  saveAuthSession,
  type AuthSession,
} from "@/lib/auth"
import type { BookedClass, InstructorVacation, VehicleType } from "@/types/classes"
import type { Admin, Instructor, LicenseTypeOption, Student } from "@/types/people"

type UserPanel = "profile" | "accounts" | "settings" | null

function DriveCityApp({
  session,
  onSignOut,
  onUpdateSession,
}: {
  session: AuthSession
  onSignOut: () => void
  onUpdateSession: (session: AuthSession) => void
}) {
  const [activeItem, setActiveItem] = useState<NavItem>("calendar")
  const [userPanel, setUserPanel] = useState<UserPanel>(null)
  const [students, setStudents] = useState<Student[]>([])
  const [instructors, setInstructors] = useState<Instructor[]>([])
  const [admins, setAdmins] = useState<Admin[]>([])
  const [bookedClasses, setBookedClasses] = useState<BookedClass[]>([])
  const [instructorVacations, setInstructorVacations] = useState<
    InstructorVacation[]
  >([])
  const [examLocations, setExamLocations] = useState<
    { id: string; name: string; address: string }[]
  >([])
  const [licenseTypes, setLicenseTypes] = useState<LicenseTypeOption[]>([])
  const [vehicles, setVehicles] = useState<
    { id: string; name: string; licensePlate: string; vehicleType: VehicleType }[]
  >([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.getStudents(),
      api.getInstructors(),
      api.getAdmins(),
      api.getBookings(),
      api.getVacations(),
      api.getLicenseTypes(),
      api.getExamLocations(),
      api.getVehicles(),
    ])
      .then(
        ([
          studentsData,
          instructorsData,
          adminsData,
          bookingsData,
          vacationsData,
          licenseTypesData,
          examLocationsData,
          vehiclesData,
        ]) => {
          setStudents(studentsData)
          setInstructors(instructorsData)
          setAdmins(adminsData)
          setBookedClasses(bookingsData)
          setInstructorVacations(vacationsData)
          setLicenseTypes(licenseTypesData)
          setExamLocations(examLocationsData)
          setVehicles(vehiclesData)
        }
      )
      .finally(() => setLoading(false))
  }, [])
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(
    null
  )
  const [selectedInstructorId, setSelectedInstructorId] = useState<
    string | null
  >(null)

  const handleNavigate = (item: NavItem) => {
    setActiveItem(item)
    setUserPanel(null)
    setSelectedStudentId(null)
    setSelectedInstructorId(null)
  }

  const handleSelectStudent = (studentId: string) => {
    setActiveItem("students")
    setUserPanel(null)
    setSelectedStudentId(studentId)
    setSelectedInstructorId(null)
  }

  const openProfile = () => {
    setUserPanel("profile")
    setSelectedStudentId(null)
    setSelectedInstructorId(null)
  }

  const openAccounts = () => {
    setUserPanel("accounts")
    setSelectedStudentId(null)
    setSelectedInstructorId(null)
  }

  const openSettings = () => {
    setUserPanel("settings")
    setSelectedStudentId(null)
    setSelectedInstructorId(null)
  }

  const closeUserPanel = () => {
    setUserPanel(null)
    setSelectedInstructorId(null)
  }

  const handleSignOut = () => {
    clearAuthSession()
    onSignOut()
  }

  const handleUpdatePhoto = (photoUrl: string) => {
    const updatedSession = { ...session, photoUrl: photoUrl || undefined }
    onUpdateSession(updatedSession)
    saveAuthSession(updatedSession)

    // Also update instructor data if user is an instructor
    if (session.instructorId) {
      setInstructors((current) =>
        current.map((instructor) =>
          instructor.id === session.instructorId
            ? { ...instructor, photoUrl: photoUrl || undefined }
            : instructor
        )
      )
    }
  }

  const isAdmin = isAdminSession(session)

  const sessionInstructorId = useMemo(
    () => getSessionInstructorId(session, instructors),
    [session, instructors]
  )

  const visibleBookedClasses = useMemo(
    () =>
      sessionInstructorId
        ? bookedClasses.filter(
            (bookedClass) => bookedClass.instructorId === sessionInstructorId
          )
        : bookedClasses,
    [bookedClasses, sessionInstructorId]
  )

  const visibleInstructorVacations = useMemo(
    () =>
      sessionInstructorId
        ? instructorVacations.filter(
            (vacation) => vacation.instructorId === sessionInstructorId
          )
        : instructorVacations,
    [instructorVacations, sessionInstructorId]
  )

  const calendarInstructors = useMemo(
    () =>
      sessionInstructorId
        ? instructors.filter(
            (instructor) => instructor.id === sessionInstructorId
          )
        : instructors,
    [instructors, sessionInstructorId]
  )

  return (
    <AppLayout
      activeItem={activeItem}
      session={session}
      onNavigate={handleNavigate}
      onMyProfile={openProfile}
      onAccounts={isAdmin ? openAccounts : undefined}
      onSettings={isAdmin ? openSettings : undefined}
      onSignOut={handleSignOut}
      hideNavItems={!!sessionInstructorId}
    >
      {() => {
        if (userPanel === "profile") {
          return <MyProfileView session={session} onBack={closeUserPanel} onUpdatePhoto={handleUpdatePhoto} />
        }

        if (userPanel === "settings" && isAdmin) {
          return (
            <SettingsView
              onBack={closeUserPanel}
              examLocations={examLocations}
              onExamLocationsChange={async (locations) => {
                const updated = await api.updateExamLocations(locations)
                setExamLocations(updated)
              }}
              licenseTypes={licenseTypes}
              onLicenseTypesChange={async (types) => {
                const updated = await api.updateLicenseTypes(types)
                setLicenseTypes(updated)
              }}
              vehicles={vehicles}
              onVehiclesChange={async (v) => {
                const updated = await api.updateVehicles(v)
                setVehicles(updated)
              }}
            />
          )
        }

        if (userPanel === "accounts" && isAdmin) {
          const selectedInstructor = instructors.find(
            (instructor) => instructor.id === selectedInstructorId
          )

          if (selectedInstructor) {
            return (
              <InstructorDetailView
                instructor={selectedInstructor}
                onBack={() => setSelectedInstructorId(null)}
                onUpdateInstructor={async (instructor) => {
                  const updated = await api.updateInstructor(instructor)
                  setInstructors((current) =>
                    current.map((item) =>
                      item.id === updated.id ? updated : item
                    )
                  )
                }}
              />
            )
          }

          return (
            <AccountsView
              instructors={instructors}
              admins={admins}
              onAddInstructor={
                isAdmin
                  ? async (instructor) => {
                      const created = await api.createInstructor(instructor)
                      setInstructors((current) => [...current, created])
                    }
                  : undefined
              }
              onAddAdmin={
                isAdmin
                  ? async (admin) => {
                      const created = await api.createAdmin(admin)
                      setAdmins((current) => [...current, created])
                    }
                  : undefined
              }
              onUpdateInstructor={async (instructor) => {
                const updated = await api.updateInstructor(instructor)
                setInstructors((current) =>
                  current.map((item) =>
                    item.id === updated.id ? updated : item
                  )
                )
              }}
              onUpdateAdmin={async (admin) => {
                const updated = await api.updateAdmin(admin)
                setAdmins((current) =>
                  current.map((item) =>
                    item.id === updated.id ? updated : item
                  )
                )
              }}
              onSelectInstructor={setSelectedInstructorId}
              onBack={closeUserPanel}
            />
          )
        }

        switch (activeItem) {
          case "students": {
            const selectedStudent = students.find(
              (student) => student.id === selectedStudentId
            )

            if (selectedStudent) {
              const studentBookings = visibleBookedClasses.filter(
                (bookedClass) => bookedClass.studentId === selectedStudent.id
              )

              return (
                <StudentDetailView
                  student={selectedStudent}
                  bookedClasses={studentBookings}
                  instructors={instructors}
                  licenseTypes={licenseTypes}
                  onBack={() => {
                    setSelectedStudentId(null)
                    if (!isAdmin) {
                      setActiveItem("calendar")
                    }
                  }}
                  onUpdateStudent={
                    isAdmin
                      ? async (student) => {
                          const updated = await api.updateStudent(student)
                          setStudents((current) =>
                            current.map((item) =>
                              item.id === updated.id ? updated : item
                            )
                          )
                        }
                      : undefined
                  }
                />
              )
            }

            return (
              <StudentsView
                students={students}
                instructors={instructors}
                licenseTypes={licenseTypes}
                onAddStudent={
                  isAdmin
                    ? async (student) => {
                        const created = await api.createStudent(student)
                        setStudents((current) => [...current, created])
                      }
                    : undefined
                }
                onUpdateStudent={
                  isAdmin
                    ? async (student) => {
                        const updated = await api.updateStudent(student)
                        setStudents((current) =>
                          current.map((item) =>
                            item.id === updated.id ? updated : item
                          )
                        )
                      }
                    : undefined
                }
                onSelectStudent={setSelectedStudentId}
              />
            )
          }
          default:
            return (
              <CalendarView
                bookedClasses={visibleBookedClasses}
                instructorVacations={visibleInstructorVacations}
                students={students}
                instructors={calendarInstructors}
                examLocations={examLocations}
                vehicles={vehicles}
                licenseTypes={licenseTypes}
                scopedInstructorId={sessionInstructorId}
                onAddBooking={
                  isAdmin
                    ? async (booking) => {
                        const created = await api.createBooking(booking)
                        setBookedClasses((current) => [...current, created])
                      }
                    : undefined
                }
                onAddVacation={
                  isAdmin
                    ? async (vacation) => {
                        const created = await api.createVacation(vacation)
                        setInstructorVacations((current) => [...current, created])
                      }
                    : undefined
                }
                onUpdateBooking={async (booking) => {
                  const updated = await api.updateBooking(booking)
                  setBookedClasses((current) =>
                    current.map((item) =>
                      item.id === updated.id ? updated : item
                    )
                  )
                }}
                onUpdateVacation={
                  isAdmin
                    ? async (vacation) => {
                        const updated = await api.updateVacation(vacation)
                        setInstructorVacations((current) =>
                          current.map((item) =>
                            item.id === updated.id ? updated : item
                          )
                        )
                      }
                    : undefined
                }
                onDeleteBooking={async (bookingId) => {
                  await api.deleteBooking(bookingId)
                  setBookedClasses((current) =>
                    current.filter((item) => item.id !== bookingId)
                  )
                }}
                onDeleteVacation={
                  isAdmin
                    ? async (vacationId) => {
                        await api.deleteVacation(vacationId)
                        setInstructorVacations((current) =>
                          current.filter((item) => item.id !== vacationId)
                        )
                      }
                    : undefined
                }
                onSelectStudent={handleSelectStudent}
              />
            )
        }
      }}
    </AppLayout>
  )
}

export function App() {
  const [session, setSession] = useState<AuthSession | null>(loadAuthSession)

  if (!session) {
    return (
      <LoginPage
        onLogin={setSession}
      />
    )
  }

  return (
    <DriveCityApp session={session} onSignOut={() => setSession(null)} onUpdateSession={setSession} />
  )
}

export default App
