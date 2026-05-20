import { useState, type KeyboardEvent, type MouseEvent } from "react"

import { BookingContextMenu } from "@/components/calendar/booking-context-menu"
import { InstructorAvatar } from "@/components/calendar/booking-avatar-group"
import { BookingTypeIcons } from "@/components/calendar/booking-type-icons"
import {
  CALENDAR_BOOKING_INSET,
  formatCalendarTime,
} from "@/lib/calendar"
import type { BookingLayout } from "@/lib/calendar-layout"
import { cn } from "@/lib/utils"
import type { ClassStatus, LessonClassType, VehicleType } from "@/types/classes"

const hoverTransitionClassName =
  "transition-all duration-300 ease-in-out motion-reduce:transition-none"

const studentLinkClassName =
  "relative z-20 min-w-0 flex-1 text-left font-semibold leading-tight hover:underline focus-visible:underline focus-visible:outline-none"

type BookingCardProps = {
  studentName: string
  instructorId: string
  instructorName: string
  instructorInitials: string
  classType: LessonClassType
  vehicleType: VehicleType
  startTime: string
  endTime: string
  backgroundColor: string
  accentColor: string
  status: ClassStatus
  style: BookingLayout
  compact?: boolean
  isVacation?: boolean
  onClick?: () => void
  onStudentClick?: () => void
  onDuplicate?: () => void
}

function getExpandedPosition(column: number, columns: number) {
  if (columns <= 1) {
    return {
      left: "0px",
      width: "100%",
    }
  }

  return {
    left: `calc(-100% * ${column} + ${CALENDAR_BOOKING_INSET}px)`,
    width: `calc(100% * ${columns} - ${CALENDAR_BOOKING_INSET * 2}px)`,
  }
}

type BookingCardContentProps = {
  studentName: string
  instructorId: string
  instructorName: string
  instructorInitials: string
  classType: LessonClassType
  vehicleType: VehicleType
  startTime: string
  endTime: string
  compact: boolean
  expanded: boolean
  isVacation?: boolean
  onStudentClick?: () => void
}

function StudentNameHeading({
  studentName,
  instructorName,
  isVacation,
  expanded,
  compact,
  onStudentClick,
}: {
  studentName: string
  instructorName: string
  isVacation: boolean
  expanded: boolean
  compact: boolean
  onStudentClick?: () => void
}) {
  const title = isVacation ? `${studentName} · ${instructorName}` : studentName
  const className = cn(
    studentLinkClassName,
    expanded ? "text-sm whitespace-normal" : "truncate",
    compact && !expanded ? "text-[11px]" : "text-sm",
    !onStudentClick && "cursor-default hover:no-underline"
  )

  if (onStudentClick && !isVacation) {
    return (
      <button
        type="button"
        data-calendar-student-link
        title={title}
        onPointerDown={(event) => event.stopPropagation()}
        onClick={(event) => {
          event.stopPropagation()
          onStudentClick()
        }}
        className={className}
      >
        {studentName}
      </button>
    )
  }

  return (
    <h3 className={className} title={title}>
      {studentName}
    </h3>
  )
}

function BookingCardContent({
  studentName,
  instructorId,
  instructorName,
  instructorInitials,
  classType,
  vehicleType,
  startTime,
  endTime,
  compact,
  expanded,
  isVacation = false,
  onStudentClick,
}: BookingCardContentProps) {
  const iconCompact = compact && !expanded
  const metaClassName = cn(
    "text-foreground/80",
    compact && !expanded ? "text-[10px]" : "text-xs"
  )

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 space-y-0.5">
        <div className="flex min-w-0 items-center gap-1">
          <StudentNameHeading
            studentName={studentName}
            instructorName={instructorName}
            isVacation={isVacation}
            expanded={expanded}
            compact={compact}
            onStudentClick={onStudentClick}
          />
          {!isVacation ? (
            <BookingTypeIcons
              classType={classType}
              vehicleType={vehicleType}
              compact={iconCompact}
              className="shrink-0"
            />
          ) : null}
        </div>
        <div className="flex min-w-0 items-center gap-1.5">
          <InstructorAvatar
            instructorId={instructorId}
            instructorName={instructorName}
            instructorInitials={instructorInitials}
            compact={iconCompact}
            className="shrink-0"
          />
          <p
            className={cn(
              metaClassName,
              "min-w-0 truncate",
              expanded && "whitespace-normal"
            )}
          >
            {isVacation
              ? expanded
                ? `${instructorName} · ${formatCalendarTime(startTime, endTime)}`
                : instructorName
              : formatCalendarTime(startTime, endTime)}
          </p>
        </div>
      </div>
    </div>
  )
}

export function BookingCard({
  studentName,
  instructorId,
  instructorName,
  instructorInitials,
  classType,
  vehicleType,
  startTime,
  endTime,
  backgroundColor,
  accentColor,
  status,
  style,
  compact = false,
  isVacation = false,
  onClick,
  onStudentClick,
  onDuplicate,
}: BookingCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const expandedPosition = getExpandedPosition(style.column, style.columns)
  const cardStyle = {
    backgroundColor,
    borderColor: accentColor,
    ...(isVacation
      ? {
          backgroundImage:
            "repeating-linear-gradient(-45deg, transparent, transparent 6px, color-mix(in srgb, var(--foreground) 6%, transparent) 6px, color-mix(in srgb, var(--foreground) 6%, transparent) 7px)",
        }
      : {}),
  }

  const handleBookingActivate = (event: MouseEvent | KeyboardEvent) => {
    if (
      event.target instanceof Element &&
      event.target.closest("[data-calendar-student-link]")
    ) {
      return
    }

    event.stopPropagation()
    setIsHovered(false)
    onClick?.()
  }

  const articleClassName = (expanded: boolean) =>
    cn(
      "box-border flex h-full w-full flex-col overflow-hidden rounded-lg border shadow-sm",
      hoverTransitionClassName,
      expanded ? "gap-2 p-3" : compact ? "gap-1 p-2" : "gap-2 p-3",
      expanded
        ? isHovered
          ? "pointer-events-auto absolute top-0 z-20 scale-100 opacity-100 shadow-lg"
          : "pointer-events-none absolute top-0 z-0 scale-[0.98] opacity-0 shadow-sm"
        : isHovered
          ? "pointer-events-none opacity-0"
          : cn(
              status === "completed" && "opacity-70",
              status === "cancelled" && "opacity-50",
              onClick && "hover:shadow-md"
            )
    )

  const card = (
    <div
      className={cn(
        "pointer-events-auto absolute",
        isHovered ? "z-50" : "z-10"
      )}
      style={{
        top: style.top,
        left: style.left,
        width: style.width,
        height: style.height,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <article
        aria-hidden={isHovered}
        role={onClick ? "button" : undefined}
        tabIndex={onClick ? 0 : undefined}
        onClick={onClick ? handleBookingActivate : undefined}
        onKeyDown={
          onClick
            ? (event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault()
                  handleBookingActivate(event)
                }
              }
            : undefined
        }
        className={cn(articleClassName(false), onClick && "cursor-pointer")}
        style={cardStyle}
      >
        <BookingCardContent
          studentName={studentName}
          instructorId={instructorId}
          instructorName={instructorName}
          instructorInitials={instructorInitials}
          classType={classType}
          vehicleType={vehicleType}
          startTime={startTime}
          endTime={endTime}
          compact={compact}
          expanded={false}
          isVacation={isVacation}
          onStudentClick={onStudentClick}
        />
      </article>

      <article
        aria-hidden={!isHovered}
        role={onClick ? "button" : undefined}
        tabIndex={onClick ? 0 : undefined}
        onClick={onClick ? handleBookingActivate : undefined}
        onKeyDown={
          onClick
            ? (event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault()
                  handleBookingActivate(event)
                }
              }
            : undefined
        }
        className={cn(articleClassName(true), onClick && "cursor-pointer")}
        style={{
          left: isHovered ? expandedPosition.left : "0px",
          width: isHovered ? expandedPosition.width : "100%",
          minHeight: "100%",
          height: isHovered ? "auto" : "100%",
          ...cardStyle,
        }}
      >
        <BookingCardContent
          studentName={studentName}
          instructorId={instructorId}
          instructorName={instructorName}
          instructorInitials={instructorInitials}
          classType={classType}
          vehicleType={vehicleType}
          startTime={startTime}
          endTime={endTime}
          compact={false}
          expanded
          isVacation={isVacation}
          onStudentClick={onStudentClick}
        />
      </article>
    </div>
  )

  if (!onDuplicate) {
    return card
  }

  return (
    <BookingContextMenu onDuplicate={onDuplicate}>{card}</BookingContextMenu>
  )
}
