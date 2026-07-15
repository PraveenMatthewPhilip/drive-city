import { useState } from "react"

import { ClassStatusBadge, PaidBadge } from "@/components/class-status-badge"
import { ColoredIconBadge } from "@/components/calendar/booking-type-icons"
import { formatTimeRange } from "@/lib/format"
import { useFormat } from "@/lib/hooks/use-format"
import { useTranslation } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { BookedClass } from "@/types/classes"
import type { Instructor, Student } from "@/types/people"
import { gearbox } from "@lucide/lab"
import {
  BookOpenIcon,
  CarFrontIcon,
  ClipboardCheckIcon,
  MapIcon,
  MoonIcon,
  RoadIcon,
  CalendarDaysIcon,
  ClockIcon,
  MapPinIcon,
  type LucideIcon,
} from "lucide-react"

type BookingDetailsPanelProps = {
  booking: BookedClass
  student?: Student
  instructor?: Instructor
  examLocations?: { id: string; name: string; address: string }[]
  onSelectStudent?: (studentId: string) => void
}

export function BookingDetailsPanel({
  booking,
  student,
  instructor,
  examLocations = [],
  onSelectStudent,
}: BookingDetailsPanelProps) {
  const { formatDate, formatLessonClassType, formatVehicleType } = useFormat()
  const { t } = useTranslation()
  const [notesTab, setNotesTab] = useState<"admin" | "exam">("admin")
  const studentName = student
    ? `${student.firstName} ${student.lastName}`
    : t("booking.unknownStudent")
  const instructorName = instructor
    ? `${instructor.firstName} ${instructor.lastName}`
    : t("booking.unknownInstructor")
  const notes = booking.notes.trim()
  const classDisplayName =
    booking.classType === "theory"
      ? booking.className || "Theory"
      : booking.classType === "custom"
        ? booking.className
        : null
  const examNotes = booking.examNotes?.trim()

  const classTypeIcons: Record<string, LucideIcon> = {
    nachfahrt: MoonIcon,
    autobahnfahrt: RoadIcon,
    uberlandfahrt: MapIcon,
    fahruebungsstunde: CarFrontIcon,
    pruefung: ClipboardCheckIcon,
    theory: BookOpenIcon,
  }
  const ClassTypeIcon = classTypeIcons[booking.classType] || CarFrontIcon

  return (
    <div className="space-y-4 py-1">
      {/* Student name */}
      <div className="flex items-start gap-2">
        <div className="flex flex-col gap-0.5 min-w-0">
          {classDisplayName ? (
            <h3 className="text-lg font-semibold">{classDisplayName}</h3>
          ) : student && onSelectStudent ? (
            <button
              type="button"
              onClick={() => onSelectStudent(booking.studentId)}
              className="text-lg font-semibold hover:underline focus-visible:underline focus-visible:outline-none text-left"
            >
              {studentName}
            </button>
          ) : (
            <h3 className="text-lg font-semibold">{studentName}</h3>
          )}
        </div>
        <div className="flex items-center gap-1 pt-1">
          {booking.paid ? <PaidBadge /> : null}
          <ClassStatusBadge status={booking.status} iconOnly />
        </div>
      </div>

      {/* Date and Time */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <CalendarDaysIcon className="size-4 text-foreground/70" />
          <span className="text-sm text-foreground/80">{formatDate(booking.date)}</span>
        </div>
        <div className="flex items-center gap-2">
          <ClockIcon className="size-4 text-foreground/70" />
          <span className="text-sm text-foreground/80">{formatTimeRange(booking.startTime, booking.endTime)}</span>
        </div>
      </div>

      {/* Class Type */}
      <div className="flex items-center gap-2">
        <ColoredIconBadge
          label={formatLessonClassType(booking.classType)}
          icon={ClassTypeIcon}
          colorClassName="bg-amber-600 text-white"
        />
        <span className="text-sm text-foreground/80">{formatLessonClassType(booking.classType)}</span>
        {booking.vehicleType === "manual" && (
          <>
            <ColoredIconBadge
              label={formatVehicleType("manual")}
              iconNode={gearbox}
              colorClassName="bg-violet-600 text-white"
            />
            <span className="text-sm text-foreground/80">{formatVehicleType("manual")}</span>
          </>
        )}
      </div>

      {/* Instructor name */}
      <div className="flex items-center gap-2">
        <CarFrontIcon className="size-4 text-foreground/70" />
        <span className="text-sm text-foreground/80">{instructorName}</span>
      </div>

      {/* Location - only for exams */}
      {booking.classType === "pruefung" && (
        <div className="flex items-center gap-2">
          <MapPinIcon className="size-4 text-foreground/70" />
          <span className="text-sm text-foreground/80">
            {booking.examLocationId
              ? (() => {
                  const loc = examLocations.find((loc) => loc.id === booking.examLocationId)
                  return loc ? `${loc.name}, ${loc.address}` : "Fahrschule DriveCity"
                })()
              : "Fahrschule DriveCity"}
          </span>
        </div>
      )}

      {/* Notes */}
      {(notes || examNotes) && (
        <div className="mt-12 grid gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-border p-0.5 w-fit">
            <button
              type="button"
              onClick={() => setNotesTab("admin")}
              className={cn(
                "rounded-md px-2 py-1 text-xs font-medium transition-colors",
                notesTab === "admin"
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              )}
            >
              {t("booking.adminNotes")}
            </button>
            {examNotes && (
              <button
                type="button"
                onClick={() => setNotesTab("exam")}
                className={cn(
                  "rounded-md px-2 py-1 text-xs font-medium transition-colors",
                  notesTab === "exam"
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                )}
              >
                {t("booking.examNotes")}
              </button>
            )}
          </div>
          <div className="rounded-md border border-input bg-transparent p-3">
            <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground">
              {notesTab === "admin" ? notes : examNotes}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
