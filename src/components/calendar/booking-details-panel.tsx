import { InstructorAvatar } from "@/components/calendar/booking-avatar-group"
import { ClassStatusBadge } from "@/components/class-status-badge"
import { Badge } from "@/components/ui/badge"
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
import { StickyNoteIcon } from "lucide-react"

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
    <div className="max-h-[70vh] space-y-4 overflow-y-auto py-1">
      <div
        className="rounded-2xl border p-4 shadow-sm"
        style={{
          backgroundColor: instructorBackgroundColor(accentColor),
          borderColor: instructorBorderColor(accentColor),
        }}
      >
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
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
            {booking.paid ? (
              <Badge variant="secondary">Paid</Badge>
            ) : null}
          </div>
          <p className="text-sm text-foreground/75">
            {formatDate(booking.date)}
            <span className="mx-1.5 text-foreground/35">·</span>
            {formatTimeRange(booking.startTime, booking.endTime)}
            <span className="mx-1.5 text-foreground/35">·</span>
            {formatLessonClassType(booking.classType)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-2xl border border-border bg-muted/20 p-3">
        <InstructorAvatar
          instructorId={booking.instructorId}
          instructorName={instructorName}
          instructorInitials={instructorInitials}
          className="!size-10"
        />
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Instructor
          </p>
          <p className="truncate font-medium">{instructorName}</p>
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
