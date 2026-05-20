import { useState, type MouseEvent } from "react"

import { InstructorAvatar } from "@/components/calendar/booking-avatar-group"
import { BookingContextMenu } from "@/components/calendar/booking-context-menu"
import { BookingTypeIcons } from "@/components/calendar/booking-type-icons"
import { cn } from "@/lib/utils"
import {
  CALENDAR_CARD_NAME_TEXT_CLASS,
  formatCalendarTime,
} from "@/lib/calendar"
import type { ClassStatus, LessonClassType, VehicleType } from "@/types/classes"

const hoverTransitionClassName =
  "transition-all duration-300 ease-in-out motion-reduce:transition-none"

type BookingChipProps = {
  studentName: string
  instructorId: string
  instructorName: string
  instructorInitials: string
  instructorPhotoUrl?: string
  classType: LessonClassType
  vehicleType: VehicleType
  startTime: string
  endTime: string
  backgroundColor: string
  accentColor: string
  status: ClassStatus
  isVacation?: boolean
  onClick?: () => void
  onDuplicate?: () => void
}

export function BookingChip({
  studentName,
  instructorId,
  instructorName,
  instructorInitials,
  instructorPhotoUrl,
  classType,
  vehicleType,
  startTime,
  endTime,
  backgroundColor,
  accentColor,
  status,
  isVacation = false,
  onClick,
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

  const chipSurfaceClassName = cn(
    "flex w-full items-center gap-1 rounded-md border px-1.5 py-1 text-left leading-tight",
    CALENDAR_CARD_NAME_TEXT_CLASS,
    hoverTransitionClassName,
    isHovered ? "opacity-0" : "truncate hover:shadow-md",
    !isHovered && status === "completed" && "opacity-70"
  )
  const expandedSurfaceClassName = cn(
    "absolute top-0 left-0 min-w-[180px] rounded-md p-2 text-left leading-snug",
    CALENDAR_CARD_NAME_TEXT_CLASS,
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
            <span className="font-medium">{studentName}</span>
            <span className="mx-1 text-foreground/50">·</span>
            <span className="text-foreground/75">
              {formatCalendarTime(startTime, endTime)}
            </span>
          </span>
          {!isVacation ? (
            <BookingTypeIcons
              classType={classType}
              vehicleType={vehicleType}
              compact
              className="shrink-0"
              uniqueKey={`${instructorId}-${studentName}`}
            />
          ) : null}
        </button>
      </div>

      <div
        aria-hidden={!isHovered}
        className={expandedSurfaceClassName}
        style={chipStyle}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1">
            <span className="font-semibold whitespace-normal">{studentName}</span>
            {!isVacation ? (
              <BookingTypeIcons
                classType={classType}
                vehicleType={vehicleType}
                className="shrink-0"
                uniqueKey={`${instructorId}-${studentName}`}
              />
            ) : null}
          </div>
          <div className="mt-1 flex items-center gap-1.5">
            <InstructorAvatar
              instructorId={instructorId}
              instructorName={instructorName}
              instructorInitials={instructorInitials}
              photoUrl={instructorPhotoUrl}
              compact
              className="shrink-0"
            />
            <button
              type="button"
              onClick={handleBookingClick}
              className="text-left text-foreground/75 hover:underline"
            >
              {formatCalendarTime(startTime, endTime)}
            </button>
          </div>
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
