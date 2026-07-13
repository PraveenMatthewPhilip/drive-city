import { useMemo, useState } from "react"

import { AccountsView } from "@/components/accounts/accounts-view"
import { LoginPage } from "@/components/auth/login-page"
import { AppLayout, type NavItem } from "@/components/app-layout"
import { CalendarView } from "@/components/calendar/calendar-view"
import { InstructorDetailView } from "@/components/instructors/instructor-detail-view"
import { MyProfileView } from "@/components/profile/my-profile-view"
import { SettingsView } from "@/components/settings/settings-view"
import { StudentDetailView } from "@/components/students/student-detail-view"
import { StudentsView } from "@/components/students/students-view"
import {
  sampleAdmins,
  sampleBookedClasses,
  sampleInstructorVacations,
  sampleInstructors,
  sampleStudents,
} from "@/data/sample-data"
import {
  clearAuthSession,
  getSessionInstructorId,
  isAdminSession,
  loadAuthSession,
  saveAuthSession,
  type AuthSession,
} from "@/lib/auth"
import { DEFAULT_LICENSE_TYPES } from "@/lib/license-types"
import type { BookedClass, InstructorVacation } from "@/types/classes"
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
  const [students, setStudents] = useState<Student[]>(sampleStudents)
  const [instructors, setInstructors] =
    useState<Instructor[]>(sampleInstructors)
  const [admins, setAdmins] = useState<Admin[]>(sampleAdmins)
  const [bookedClasses, setBookedClasses] =
    useState<BookedClass[]>(sampleBookedClasses)
  const [instructorVacations, setInstructorVacations] = useState<
    InstructorVacation[]
  >(sampleInstructorVacations)
  const [examLocations, setExamLocations] = useState<
    { id: string; name: string; address: string }[]
  >([])
  const [licenseTypes, setLicenseTypes] = useState<LicenseTypeOption[]>(
    DEFAULT_LICENSE_TYPES
  )
  const [vehicles, setVehicles] = useState<
    { id: string; name: string; licensePlate: string }[]
  >([])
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
              onExamLocationsChange={setExamLocations}
              licenseTypes={licenseTypes}
              onLicenseTypesChange={setLicenseTypes}
              vehicles={vehicles}
              onVehiclesChange={setVehicles}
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
                onUpdateInstructor={(instructor) =>
                  setInstructors((current) =>
                    current.map((item) =>
                      item.id === instructor.id ? instructor : item
                    )
                  )
                }
              />
            )
          }

          return (
            <AccountsView
              instructors={instructors}
              admins={admins}
              onAddInstructor={
                isAdmin
                  ? (instructor) =>
                      setInstructors((current) => [...current, instructor])
                  : undefined
              }
              onAddAdmin={
                isAdmin
                  ? (admin) => setAdmins((current) => [...current, admin])
                  : undefined
              }
              onUpdateInstructor={(instructor) =>
                setInstructors((current) =>
                  current.map((item) =>
                    item.id === instructor.id ? instructor : item
                  )
                )
              }
              onUpdateAdmin={(admin) =>
                setAdmins((current) =>
                  current.map((item) =>
                    item.id === admin.id ? admin : item
                  )
                )
              }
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
                  examLocations={examLocations}
                  licenseTypes={licenseTypes}
                  onBack={() => setSelectedStudentId(null)}
                  onUpdateStudent={(student) =>
                    setStudents((current) =>
                      current.map((item) =>
                        item.id === student.id ? student : item
                      )
                    )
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
                    ? (student) =>
                        setStudents((current) => [...current, student])
                    : undefined
                }
                onUpdateStudent={(student) =>
                  setStudents((current) =>
                    current.map((item) =>
                      item.id === student.id ? student : item
                    )
                  )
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
                scopedInstructorId={sessionInstructorId}
                onAddBooking={
                  isAdmin
                    ? (booking) =>
                        setBookedClasses((current) => [
                          ...current,
                          { ...booking, id: crypto.randomUUID() },
                        ])
                    : undefined
                }
                onAddVacation={
                  isAdmin
                    ? (vacation) =>
                        setInstructorVacations((current) => [
                          ...current,
                          { ...vacation, id: crypto.randomUUID() },
                        ])
                    : undefined
                }
                onUpdateBooking={(booking) =>
                  setBookedClasses((current) =>
                    current.map((item) =>
                      item.id === booking.id ? booking : item
                    )
                  )
                }
                onUpdateVacation={
                  isAdmin
                    ? (vacation) =>
                        setInstructorVacations((current) =>
                          current.map((item) =>
                            item.id === vacation.id ? vacation : item
                          )
                        )
                    : undefined
                }
                onDeleteBooking={(bookingId) =>
                  setBookedClasses((current) =>
                    current.filter((item) => item.id !== bookingId)
                  )
                }
                onDeleteVacation={
                  isAdmin
                    ? (vacationId) =>
                        setInstructorVacations((current) =>
                          current.filter((item) => item.id !== vacationId)
                        )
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
        instructors={sampleInstructors}
        admins={sampleAdmins}
        onLogin={setSession}
      />
    )
  }

  return (
    <DriveCityApp session={session} onSignOut={() => setSession(null)} onUpdateSession={setSession} />
  )
}

export default App
