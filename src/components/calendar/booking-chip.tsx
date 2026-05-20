import { useState, type MouseEvent } from "react"

import { BookingContextMenu } from "@/components/calendar/booking-context-menu"
import { BookingTypeIcons } from "@/components/calendar/booking-type-icons"
import { cn } from "@/lib/utils"
import { formatCalendarTime } from "@/lib/calendar"
import type { ClassStatus, LessonClassType, VehicleType } from "@/types/classes"

const hoverTransitionClassName =
  "transition-all duration-300 ease-in-out motion-reduce:transition-none"

type BookingChipProps = {
  studentName: string
  classType: LessonClassType
  vehicleType: VehicleType
  startTime: string
  endTime: string
  backgroundColor: string
  accentColor: string
  status: ClassStatus
  isVacation?: boolean
  onClick?: () => void
  onStudentClick?: () => void
  onDuplicate?: () => void
}

function StudentNameLabel({
  studentName,
  onStudentClick,
  className,
}: {
  studentName: string
  onStudentClick?: () => void
  className?: string
}) {
  if (!onStudentClick) {
    return <span className={className}>{studentName}</span>
  }

  return (
    <button
      type="button"
      data-calendar-student-link
      onPointerDown={(event) => event.stopPropagation()}
      onClick={(event) => {
        event.stopPropagation()
        onStudentClick()
      }}
      className={cn(
        className,
        "relative z-20 shrink-0 cursor-pointer text-left hover:underline focus-visible:underline focus-visible:outline-none"
      )}
    >
      {studentName}
    </button>
  )
}

export function BookingChip({
  studentName,
  classType,
  vehicleType,
  startTime,
  endTime,
  backgroundColor,
  accentColor,
  status,
  isVacation = false,
  onClick,
  onStudentClick,
  onDuplicate,
}: BookingChipProps) {
  const [isHovered, setIsHovered] = useState(false)
  const chipStyle = {
    backgroundColor,
    borderColor: accentColor,
    ...(isVacation
      ? {
          backgroundImage:
            "repeating-linear-gradient(-45deg, transparent, transparent 6px, color-mix(in srgb, var(--foreground) 6%, transparent) 6px, color-mix(in srgb, var(--foreground) 6%, transparent) 7px)",
        }
      : {}),
  }

  const handleBookingClick = (event: MouseEvent) => {
    event.stopPropagation()
    setIsHovered(false)
    ;(event.currentTarget as HTMLElement).blur()
    onClick?.()
  }

  const studentClickHandler = isVacation ? undefined : onStudentClick
  const chipSurfaceClassName = cn(
    "flex w-full items-center gap-1 rounded-md border px-1.5 py-1 text-left text-[11px] leading-tight",
    hoverTransitionClassName,
    isHovered ? "opacity-0" : "truncate hover:shadow-md",
    !isHovered && status === "completed" && "opacity-70"
  )
  const expandedSurfaceClassName = cn(
    "absolute top-0 left-0 min-w-[180px] rounded-md p-2 text-left text-[11px] leading-snug",
    hoverTransitionClassName,
    "origin-top-left",
    isHovered
      ? "pointer-events-auto z-50 scale-100 border opacity-100 shadow-lg"
      : "pointer-events-none z-0 scale-[0.98] border opacity-0 shadow-sm"
  )

  const chip = (
    <div
      className="relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className={chipSurfaceClassName} style={chipStyle}>
        <button
          type="button"
          onClick={handleBookingClick}
          className="flex min-w-0 flex-1 items-center gap-1 truncate text-left hover:shadow-md"
        >
          <span className="min-w-0 truncate">
            <span className="font-medium">
              {formatCalendarTime(startTime, endTime)}
            </span>
            <span className="mx-1 text-foreground/50">·</span>
            {!studentClickHandler ? (
              <span>{studentName}</span>
            ) : null}
          </span>
          {!isVacation ? (
            <BookingTypeIcons
              classType={classType}
              vehicleType={vehicleType}
              compact
              className="shrink-0"
            />
          ) : null}
        </button>
        {studentClickHandler ? (
          <StudentNameLabel
            studentName={studentName}
            onStudentClick={studentClickHandler}
            className="min-w-0 truncate"
          />
        ) : null}
      </div>

      <div
        aria-hidden={!isHovered}
        className={expandedSurfaceClassName}
        style={chipStyle}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1">
            <StudentNameLabel
              studentName={studentName}
              onStudentClick={studentClickHandler}
              className="font-semibold whitespace-normal"
            />
            {!isVacation ? (
              <BookingTypeIcons
                classType={classType}
                vehicleType={vehicleType}
                className="shrink-0"
              />
            ) : null}
          </div>
          <button
            type="button"
            onClick={handleBookingClick}
            className="mt-1 text-left text-foreground/75 hover:underline"
          >
            {formatCalendarTime(startTime, endTime)}
          </button>
        </div>
      </div>
    </div>
  )

  if (!onDuplicate) {
    return chip
  }

  return (
    <BookingContextMenu onDuplicate={onDuplicate}>{chip}</BookingContextMenu>
  )
}
