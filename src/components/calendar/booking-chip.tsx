import { useState, type MouseEvent, useRef, useEffect } from "react"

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
  const isHoveredRef = useRef(isHovered)
  const touchStartX = useRef<number>(0)
  const touchStartY = useRef<number>(0)
  const chipRef = useRef<HTMLDivElement>(null)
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

  const handleTouchStart = (e: TouchEvent) => {
    e.stopPropagation()
    touchStartX.current = e.touches[0].clientX
    touchStartY.current = e.touches[0].clientY
  }

  const handleTouchMove = (e: TouchEvent) => {
    e.stopPropagation()
    e.preventDefault()
    const deltaX = e.touches[0].clientX - touchStartX.current
    const deltaY = e.touches[0].clientY - touchStartY.current

    // Track horizontal vs vertical movement for swipe detection
    const isHorizontal = Math.abs(deltaX) > Math.abs(deltaY)
    const isSignificantMove = Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5

    if (isHorizontal && isSignificantMove) {
      // Horizontal swipe detected - will be handled in touchend
    }
  }

  const handleTouchEnd = (e: TouchEvent) => {
    e.stopPropagation()
    const touchEndX = e.changedTouches[0].clientX
    const touchEndY = e.changedTouches[0].clientY
    const deltaX = touchEndX - touchStartX.current
    const deltaY = touchEndY - touchStartY.current

    // Detect horizontal swipe (more horizontal than vertical movement)
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 30) {
      // Swipe right to expand, swipe left to collapse
      if (deltaX > 0 && !isHoveredRef.current) {
        setIsHovered(true)
      } else if (deltaX < 0 && isHoveredRef.current) {
        setIsHovered(false)
      }
    }
  }

  useEffect(() => {
    isHoveredRef.current = isHovered
  }, [isHovered])

  useEffect(() => {
    const chip = chipRef.current
    if (!chip) return

    chip.addEventListener('touchstart', handleTouchStart, { passive: false, capture: true })
    chip.addEventListener('touchmove', handleTouchMove, { passive: false, capture: true })
    chip.addEventListener('touchend', handleTouchEnd, { passive: false, capture: true })

    return () => {
      chip.removeEventListener('touchstart', handleTouchStart, true)
      chip.removeEventListener('touchmove', handleTouchMove, true)
      chip.removeEventListener('touchend', handleTouchEnd, true)
    }
  }, [])

  useEffect(() => {
    const handleClickOutside = (event: globalThis.MouseEvent) => {
      if (chipRef.current && !chipRef.current.contains(event.target as Node) && isHovered) {
        event.stopPropagation()
        event.preventDefault()
        setIsHovered(false)
      }
    }

    const handleContextMenu = (event: globalThis.MouseEvent) => {
      if (chipRef.current && !chipRef.current.contains(event.target as Node) && isHovered) {
        event.stopPropagation()
        event.preventDefault()
        setIsHovered(false)
      }
    }

    document.addEventListener('click', handleClickOutside, true)
    document.addEventListener('contextmenu', handleContextMenu, true)
    return () => {
      document.removeEventListener('click', handleClickOutside, true)
      document.removeEventListener('contextmenu', handleContextMenu, true)
    }
  }, [isHovered])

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
      ? "pointer-events-auto z-50 scale-100 border opacity-100 shadow-lg cursor-pointer"
      : "pointer-events-none z-0 scale-[0.98] border opacity-0 shadow-sm"
  )

  const chip = (
    <div
      ref={chipRef}
      className="relative booking-chip"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className={chipSurfaceClassName} style={chipStyle}>
        <button
          type="button"
          onClick={handleBookingClick}
          className="flex min-w-0 flex-1 flex-col items-start gap-0.5 text-left hover:shadow-md"
        >
          {/* First line: Time */}
          {!isVacation ? (
            <span className="text-foreground/80">
              {formatCalendarTime(startTime, endTime)}
            </span>
          ) : (
            <span className="text-foreground/80">{instructorName}</span>
          )}

          {/* Second line: Student name and class icons */}
          <div className="flex w-full min-w-0 items-center gap-1">
            <span className="font-medium truncate">{studentName}</span>
            {!isVacation ? (
              <BookingTypeIcons
                classType={classType}
                vehicleType={vehicleType}
                compact
                className="shrink-0"
                uniqueKey={`${instructorId}-${studentName}`}
              />
            ) : null}
          </div>

          {/* Third line: Instructor name */}
          {!isVacation && (
            <span className="text-foreground/70 truncate">{instructorName}</span>
          )}
        </button>
      </div>

      <div
        aria-hidden={!isHovered}
        className={expandedSurfaceClassName}
        style={chipStyle}
        onClick={handleBookingClick}
      >
        <div className="min-w-0 flex flex-col items-start gap-0.5">
          {/* First line: Time */}
          {!isVacation ? (
            <span className="text-foreground/80">
              {formatCalendarTime(startTime, endTime)}
            </span>
          ) : (
            <span className="text-foreground/80">{instructorName}</span>
          )}

          {/* Second line: Student name and class icons */}
          <div className="flex w-full min-w-0 items-center gap-1">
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

          {/* Third line: Instructor name */}
          {!isVacation && (
            <span className="text-foreground/70 truncate">{instructorName}</span>
          )}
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
