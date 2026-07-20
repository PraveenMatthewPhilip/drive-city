import { useState } from "react"

import { ClassStatusBadge, PaidBadge } from "@/components/class-status-badge"
import {
  ColoredIconBadge,
  classTypeColors,
  manualVehicleColor,
} from "@/components/calendar/booking-type-icons"
import { formatTimeRange } from "@/lib/format"
import { useFormat } from "@/lib/hooks/use-format"
import { useTranslation } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { BookedClass, VehicleType } from "@/types/classes"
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
  vehicles?: { id: string; name: string; licensePlate: string; vehicleType: VehicleType }[]
  onSelectStudent?: (studentId: string) => void
}

export function BookingDetailsPanel({
  booking,
  student,
  instructor,
  vehicles = [],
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
  const accentColor = instructor?.defaultColor ?? "#d4d4d8"
  const vehicle = vehicles.find((v) => v.id === booking.vehicleId)

  return (
    <div className="space-y-4 py-1">
      {/* Header card */}
      <div
        className="rounded-lg border border-l-[3px] bg-card p-4 shadow-sm"
        style={{ borderLeftColor: accentColor }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            {classDisplayName ? (
              <h3 className="text-lg leading-tight font-semibold">
                {classDisplayName}
              </h3>
            ) : student && onSelectStudent ? (
              <button
                type="button"
                onClick={() => onSelectStudent(booking.studentId)}
                className="text-left text-lg leading-tight font-semibold hover:underline focus-visible:underline focus-visible:outline-none"
              >
                {studentName}
              </button>
            ) : (
              <h3 className="text-lg leading-tight font-semibold">
                {studentName}
              </h3>
            )}
            <p className="text-sm text-muted-foreground">
              {formatLessonClassType(booking.classType)}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1 pt-0.5">
            {booking.paid ? <PaidBadge /> : null}
            <ClassStatusBadge status={booking.status} iconOnly />
          </div>
        </div>
      </div>

      {/* Date and Time */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="flex items-center gap-2">
          <CalendarDaysIcon className="size-4 text-muted-foreground" />
          <span className="text-sm text-foreground/80">
            {formatDate(booking.date)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <ClockIcon className="size-4 text-muted-foreground" />
          <span className="text-sm text-foreground/80">
            {formatTimeRange(booking.startTime, booking.endTime)}
          </span>
        </div>
      </div>

      {/* Class Type & Vehicle */}
      <div className="flex flex-wrap items-center gap-2">
        <ColoredIconBadge
          label={formatLessonClassType(booking.classType)}
          icon={ClassTypeIcon}
          colorClassName={classTypeColors[booking.classType]}
        />
        <span className="text-sm text-foreground/80">
          {formatLessonClassType(booking.classType)}
        </span>
        {booking.vehicleType === "manual" && (
          <>
            <span className="text-foreground/30">·</span>
            <ColoredIconBadge
              label={formatVehicleType("manual")}
              iconNode={gearbox}
              colorClassName={manualVehicleColor}
            />
            <span className="text-sm text-foreground/80">
              {formatVehicleType("manual")}
            </span>
          </>
        )}
      </div>

      {/* Instructor name */}
      <div className="flex items-center gap-2">
        <CarFrontIcon className="size-4 text-muted-foreground" />
        <span className="text-sm text-foreground/80">{instructorName}</span>
      </div>

      {/* Vehicle */}
      {vehicle && (
        <div className="flex items-center gap-2">
          <CarFrontIcon className="size-4 text-muted-foreground" />
          <span className="text-sm text-foreground/80">
            {vehicle.name} ({vehicle.licensePlate})
          </span>
        </div>
      )}

      {/* Location - only for exams */}
      {booking.classType === "pruefung" && (
        <div className="flex items-center gap-2">
          <MapPinIcon className="size-4 text-foreground/70" />
          <span className="text-sm text-foreground/80">
            {booking.examLocationId
              ? (() => {
                  const loc = examLocations.find(
                    (loc) => loc.id === booking.examLocationId
                  )
                  return loc
                    ? `${loc.name}, ${loc.address}`
                    : "Fahrschule DriveCity"
                })()
              : "Fahrschule DriveCity"}
          </span>
        </div>
      )}

      {/* Notes */}
      {(notes || examNotes) && (
        <div className="mt-12 grid gap-2">
          <div className="flex w-fit items-center gap-1 rounded-lg border border-border p-0.5">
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
