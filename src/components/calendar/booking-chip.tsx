import { useState, type MouseEvent, useRef, useEffect } from "react"

import { CheckIcon, EuroIcon, XIcon } from "lucide-react"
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
  vehicleName?: string
  startTime: string
  endTime: string
  accentColor: string
  status: ClassStatus
  paid: boolean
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
  vehicleName,
  startTime,
  endTime,
  accentColor,
  status,
  paid,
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
    backgroundColor: "var(--card)",
    borderLeftColor: accentColor,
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

    chip.addEventListener("touchstart", handleTouchStart, {
      passive: false,
      capture: true,
    })
    chip.addEventListener("touchmove", handleTouchMove, {
      passive: false,
      capture: true,
    })
    chip.addEventListener("touchend", handleTouchEnd, {
      passive: false,
      capture: true,
    })

    return () => {
      chip.removeEventListener("touchstart", handleTouchStart, true)
      chip.removeEventListener("touchmove", handleTouchMove, true)
      chip.removeEventListener("touchend", handleTouchEnd, true)
    }
  }, [])

  useEffect(() => {
    const handleClickOutside = (event: globalThis.MouseEvent) => {
      if (
        chipRef.current &&
        !chipRef.current.contains(event.target as Node) &&
        isHovered
      ) {
        event.stopPropagation()
        event.preventDefault()
        setIsHovered(false)
      }
    }

    const handleContextMenu = (event: globalThis.MouseEvent) => {
      if (
        chipRef.current &&
        !chipRef.current.contains(event.target as Node) &&
        isHovered
      ) {
        event.stopPropagation()
        event.preventDefault()
        setIsHovered(false)
      }
    }

    document.addEventListener("click", handleClickOutside, true)
    document.addEventListener("contextmenu", handleContextMenu, true)
    return () => {
      document.removeEventListener("click", handleClickOutside, true)
      document.removeEventListener("contextmenu", handleContextMenu, true)
    }
  }, [isHovered])

  const handleBookingClick = (event: MouseEvent) => {
    event.stopPropagation()
    setIsHovered(false)
    ;(event.currentTarget as HTMLElement).blur()
    onClick?.()
  }

  const chipSurfaceClassName = cn(
    "flex w-full items-center gap-1 rounded-md border border-l-[3px] px-1.5 py-1 text-left leading-tight shadow-sm",
    CALENDAR_CARD_NAME_TEXT_CLASS,
    hoverTransitionClassName,
    isHovered ? "opacity-0" : "truncate hover:border-border/80 hover:shadow-md",
    !isHovered && status === "completed" && "opacity-80",
    !isHovered &&
      status === "cancelled" &&
      "line-through decoration-foreground/40 opacity-50"
  )
  const expandedSurfaceClassName = cn(
    "absolute top-0 left-0 min-w-[180px] rounded-md border border-l-[3px] p-2 text-left leading-snug shadow-xl",
    CALENDAR_CARD_NAME_TEXT_CLASS,
    hoverTransitionClassName,
    "origin-top-left",
    isHovered
      ? "pointer-events-auto z-50 scale-100 cursor-pointer opacity-100"
      : "pointer-events-none z-0 scale-[0.98] opacity-0 shadow-sm"
  )

  const chip = (
    <div
      ref={chipRef}
      className="booking-chip relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className={chipSurfaceClassName} style={chipStyle}>
        <button
          type="button"
          onClick={handleBookingClick}
          className="flex min-w-0 flex-1 flex-col items-start gap-0.5 text-left"
        >
          {/* First line: Time + status */}
          <div className="flex w-full min-w-0 items-center justify-between gap-1">
            {!isVacation ? (
              <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                {formatCalendarTime(startTime, endTime)}
              </span>
            ) : (
              <span className="text-[10px] font-medium text-muted-foreground">
                {instructorName}
              </span>
            )}
            {!isVacation && (
              <span className="flex shrink-0 items-center gap-0.5">
                {status === "completed" && (
                  <span
                    className="inline-flex size-4 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600"
                    title="Completed"
                  >
                    <CheckIcon className="size-3" />
                  </span>
                )}
                {status === "cancelled" && (
                  <span
                    className="inline-flex size-4 items-center justify-center rounded-full bg-destructive/15 text-destructive"
                    title="Cancelled"
                  >
                    <XIcon className="size-3" />
                  </span>
                )}
                {paid && (
                  <span
                    className="inline-flex size-4 items-center justify-center rounded-full bg-amber-500/15 text-amber-600"
                    title="Paid"
                  >
                    <EuroIcon className="size-2.5" />
                  </span>
                )}
              </span>
            )}
          </div>

          {/* Second line: Student name and class icons */}
          <div className="flex w-full min-w-0 items-center gap-1">
            <span
              className={cn(
                "truncate font-semibold text-foreground",
                status === "cancelled" &&
                  "line-through decoration-foreground/30"
              )}
            >
              {studentName}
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
          </div>

          {/* Third line: Instructor name */}
          {!isVacation && (
            <span className="truncate text-[10px] text-muted-foreground">
              {instructorName}
            </span>
          )}
          {!isVacation && vehicleName && (
            <span className="truncate text-[10px] text-muted-foreground">
              {vehicleName}
            </span>
          )}
        </button>
      </div>

      <div
        aria-hidden={!isHovered}
        className={expandedSurfaceClassName}
        style={chipStyle}
        onClick={handleBookingClick}
      >
        <div className="flex min-w-0 flex-col items-start gap-0.5">
          {/* First line: Time + status */}
          <div className="flex w-full min-w-0 items-center justify-between gap-1">
            {!isVacation ? (
              <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                {formatCalendarTime(startTime, endTime)}
              </span>
            ) : (
              <span className="text-[10px] font-medium text-muted-foreground">
                {instructorName}
              </span>
            )}
            {!isVacation && (
              <span className="flex shrink-0 items-center gap-0.5">
                {status === "completed" && (
                  <span
                    className="inline-flex size-4 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600"
                    title="Completed"
                  >
                    <CheckIcon className="size-3" />
                  </span>
                )}
                {status === "cancelled" && (
                  <span
                    className="inline-flex size-4 items-center justify-center rounded-full bg-destructive/15 text-destructive"
                    title="Cancelled"
                  >
                    <XIcon className="size-3" />
                  </span>
                )}
                {paid && (
                  <span
                    className="inline-flex size-4 items-center justify-center rounded-full bg-amber-500/15 text-amber-600"
                    title="Paid"
                  >
                    <EuroIcon className="size-2.5" />
                  </span>
                )}
              </span>
            )}
          </div>

          {/* Second line: Student name and class icons */}
          <div className="flex w-full min-w-0 items-center gap-1">
            <span
              className={cn(
                "font-semibold whitespace-normal text-foreground",
                status === "cancelled" &&
                  "line-through decoration-foreground/30"
              )}
            >
              {studentName}
            </span>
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
            <span className="truncate text-[10px] text-muted-foreground">
              {instructorName}
            </span>
          )}
          {!isVacation && vehicleName && (
            <span className="truncate text-[10px] text-muted-foreground">
              {vehicleName}
            </span>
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
