import { InstructorAvatar } from "@/components/calendar/booking-avatar-group"
import { BookingTypeIcons } from "@/components/calendar/booking-type-icons"
import { ClassStatusBadge, PaidBadge } from "@/components/class-status-badge"
import {
  instructorBackgroundColor,
  instructorBorderColor,
} from "@/lib/calendar"
import { getInitials } from "@/lib/avatars"
import {
  formatDate,
  formatLessonClassType,
  formatTimeRange,
} from "@/lib/format"
import type { BookedClass } from "@/types/classes"
import type { Instructor, Student } from "@/types/people"
import {
  CalendarDaysIcon,
  ClockIcon,
  StickyNoteIcon,
  UserIcon,
} from "lucide-react"

type BookingDetailsPanelProps = {
  booking: BookedClass
  student?: Student
  instructor?: Instructor
  onSelectStudent?: (studentId: string) => void
}

export function BookingDetailsPanel({
  booking,
  student,
  instructor,
  onSelectStudent,
}: BookingDetailsPanelProps) {
  const accentColor = instructor?.defaultColor ?? "#d4d4d8"
  const studentName = student
    ? `${student.firstName} ${student.lastName}`
    : "Unknown student"
  const instructorName = instructor
    ? `${instructor.firstName} ${instructor.lastName}`
    : "Unknown instructor"
  const instructorInitials = instructor
    ? getInitials(instructor.firstName, instructor.lastName)
    : "?"
  const notes = booking.notes.trim()

  return (
    <div className="space-y-4 py-1">
      <div
        className="rounded-2xl border p-4 shadow-sm"
        style={{
          backgroundColor: instructorBackgroundColor(accentColor),
          borderColor: instructorBorderColor(accentColor),
        }}
      >
        <div className="flex items-center gap-4">
          <InstructorAvatar
            instructorId={booking.instructorId}
            instructorName={instructorName}
            instructorInitials={instructorInitials}
            photoUrl={instructor?.photoUrl}
            className="!size-10"
          />
          <div className="h-8 w-px shrink-0 bg-foreground/10" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <UserIcon className="size-4 text-foreground/70" />
              {student && onSelectStudent ? (
                <button
                  type="button"
                  onClick={() => onSelectStudent(booking.studentId)}
                  className="font-heading text-lg font-semibold tracking-tight hover:underline focus-visible:underline focus-visible:outline-none"
                >
                  {studentName}
                </button>
              ) : (
                <h3 className="font-heading text-lg font-semibold tracking-tight">
                  {studentName}
                </h3>
              )}
              <ClassStatusBadge status={booking.status} />
              {booking.paid ? <PaidBadge /> : null}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <BookingTypeIcons
                classType={booking.classType}
                vehicleType={booking.vehicleType}
                className="shrink-0"
                uniqueKey={`${booking.instructorId}-${booking.studentId}`}
              />
              <span className="text-sm text-foreground/75">
                {formatLessonClassType(booking.classType)}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm text-foreground/75">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDaysIcon className="size-4 text-foreground/70" />
                {formatDate(booking.date)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ClockIcon className="size-4 text-foreground/70" />
                {formatTimeRange(booking.startTime, booking.endTime)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {notes ? (
        <div className="rounded-2xl border border-border bg-muted/25 p-4">
          <div className="mb-2 flex items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            <StickyNoteIcon className="size-3.5" />
            Notes
          </div>
          <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
            {notes}
          </p>
        </div>
      ) : null}
    </div>
  )
}
