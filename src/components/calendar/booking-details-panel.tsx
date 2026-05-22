import { ClassStatusBadge, PaidBadge } from "@/components/class-status-badge"
import { ColoredIconBadge } from "@/components/calendar/booking-type-icons"
import {
  formatDate,
  formatLessonClassType,
  formatTimeRange,
} from "@/lib/format"
import type { BookedClass } from "@/types/classes"
import type { Instructor, Student } from "@/types/people"
import { gearbox } from "@lucide/lab"
import {
  CarFrontIcon,
  ClipboardCheckIcon,
  MapIcon,
  MoonIcon,
  RoadIcon,
  CalendarDaysIcon,
  ClockIcon,
  MapPinIcon,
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
  const studentName = student
    ? `${student.firstName} ${student.lastName}`
    : "Unknown student"
  const instructorName = instructor
    ? `${instructor.firstName} ${instructor.lastName}`
    : "Unknown instructor"
  const notes = booking.notes.trim()

  const classTypeIcons: Record<string, any> = {
    nachfahrt: MoonIcon,
    autobahnfahrt: RoadIcon,
    uberlandfahrt: MapIcon,
    fahruebungsstunde: CarFrontIcon,
    pruefung: ClipboardCheckIcon,
  }
  const ClassTypeIcon = classTypeIcons[booking.classType] || CarFrontIcon

  return (
    <div className="space-y-4 py-1">
      {/* Student name */}
      <div className="flex items-center gap-2">
        {student && onSelectStudent ? (
          <button
            type="button"
            onClick={() => onSelectStudent(booking.studentId)}
            className="text-lg font-semibold hover:underline focus-visible:underline focus-visible:outline-none"
          >
            {studentName}
          </button>
        ) : (
          <h3 className="text-lg font-semibold">{studentName}</h3>
        )}
        {booking.paid ? <PaidBadge /> : null}
        <ClassStatusBadge status={booking.status} />
      </div>

      {/* Date and Time */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <CalendarDaysIcon className="size-4 text-foreground/70" />
          <span className="text-sm font-medium">{formatDate(booking.date)}</span>
        </div>
        <div className="flex items-center gap-2">
          <ClockIcon className="size-4 text-foreground/70" />
          <span className="text-sm font-medium">{formatTimeRange(booking.startTime, booking.endTime)}</span>
        </div>
      </div>

      {/* Class Type */}
      <div className="flex items-center gap-3">
        <ColoredIconBadge
          label={formatLessonClassType(booking.classType)}
          icon={ClassTypeIcon}
          colorClassName="bg-amber-600 text-white"
        />
        <span className="text-sm font-medium">{formatLessonClassType(booking.classType)}</span>
        {booking.vehicleType === "manual" && (
          <>
            <ColoredIconBadge
              label="Manual"
              iconNode={gearbox}
              colorClassName="bg-violet-600 text-white"
            />
            <span className="text-sm font-medium">Manual</span>
          </>
        )}
      </div>

      {/* Instructor name */}
      <div className="flex items-center gap-2">
        <CarFrontIcon className="size-4 text-foreground/70" />
        <span className="text-sm font-medium">{instructorName}</span>
      </div>

      {/* Location */}
      <div className="flex items-center gap-2">
        <MapPinIcon className="size-4 text-foreground/70" />
        <span className="text-sm font-medium">Drive City</span>
      </div>

      {/* Notes */}
      {notes ? (
        <>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium">
            Notes
          </div>
          <div className="rounded-lg border border-border bg-muted/25 p-4">
            <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
              {notes}
            </p>
          </div>
        </>
      ) : null}
    </div>
  )
}
