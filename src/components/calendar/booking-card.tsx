import { useState, type KeyboardEvent, type MouseEvent, useRef, useEffect } from "react"

import { BookingContextMenu } from "@/components/calendar/booking-context-menu"
import { BookingTypeIcons } from "@/components/calendar/booking-type-icons"
import {
  CALENDAR_BOOKING_INSET,
  CALENDAR_CARD_NAME_TEXT_CLASS,
  formatCalendarTime,
} from "@/lib/calendar"
import type { BookingLayout } from "@/lib/calendar-layout"
import { cn } from "@/lib/utils"
import type { ClassStatus, LessonClassType, VehicleType } from "@/types/classes"

const hoverTransitionClassName =
  "transition-all duration-300 ease-in-out motion-reduce:transition-none"

type BookingCardProps = {
  studentName: string
  instructorId: string
  instructorName: string
  classType: LessonClassType
  vehicleType: VehicleType
  startTime: string
  endTime: string
  status: ClassStatus
  backgroundColor: string
  accentColor: string
  style: BookingLayout
  compact?: boolean
  wrapContent?: boolean
  onClick?: () => void
  onDuplicate?: () => void
  isVacation?: boolean
  view?: 'day' | 'week' | 'month'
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
  instructorPhotoUrl?: string
  classType: LessonClassType
  vehicleType: VehicleType
  startTime: string
  endTime: string
  compact: boolean
  wrapContent: boolean
  expanded: boolean
  isVacation?: boolean
}

const WRAP_HOVER_MIN_WIDTH = 180

function getWrapHoverExpandedStyle(column: number, columns: number) {
  const base = getExpandedPosition(column, columns)

  return {
    left: base.left,
    width: `max(${base.width}, ${WRAP_HOVER_MIN_WIDTH}px)`,
    minWidth: `${WRAP_HOVER_MIN_WIDTH}px`,
  }
}

function WrapHoverBookingContent({
  studentName,
  instructorId,
  instructorName,
  classType,
  vehicleType,
  startTime,
  endTime,
  isVacation = false,
}: Omit<BookingCardContentProps, "compact" | "expanded" | "wrapContent" | "instructorInitials" | "instructorPhotoUrl">) {
  return (
    <StackedBookingContent
      studentName={studentName}
      instructorId={instructorId}
      instructorName={instructorName}
      classType={classType}
      vehicleType={vehicleType}
      startTime={startTime}
      endTime={endTime}
      isVacation={isVacation}
      iconsCompact={false}
      showInstructor={true}
    />
  )
}

type StackedBookingContentProps = Omit<
  BookingCardContentProps,
  "compact" | "expanded" | "wrapContent" | "instructorInitials" | "instructorPhotoUrl"
> & {
  iconsCompact?: boolean
  verticalName?: boolean
  moreThanTwoItems?: boolean
  showInstructor?: boolean
}

function StackedBookingContent({
  studentName,
  instructorId,
  instructorName,
  classType,
  vehicleType,
  startTime,
  endTime,
  isVacation = false,
  iconsCompact = true,
  verticalName = false,
  moreThanTwoItems = false,
  showInstructor = true,
}: StackedBookingContentProps) {
  const nameTitle = isVacation
    ? `${studentName} · ${instructorName}`
    : studentName
  const timeText = formatCalendarTime(startTime, endTime)
  const displayName = moreThanTwoItems ? studentName.split(/\s+/)[0] : studentName

  return (
    <div className="@container flex min-h-0 w-full flex-col items-start gap-0.5">
      {/* First line: Time */}
      {!isVacation ? (
        <p
          className={cn(
            "min-w-0 truncate leading-none text-foreground/80",
            CALENDAR_CARD_NAME_TEXT_CLASS
          )}
          title={timeText}
        >
          {timeText}
        </p>
      ) : (
        <p
          className={cn(
            "min-w-0 truncate leading-none text-foreground/80",
            CALENDAR_CARD_NAME_TEXT_CLASS
          )}
          title={instructorName}
        >
          {instructorName}
        </p>
      )}

      {/* Second line: Student name and class icons */}
      <div className={cn(
        "flex w-full min-w-0 items-center gap-1.5",
        moreThanTwoItems ? "flex-col items-center" : ""
      )}>
        <h3
          className={cn(
            "min-w-0 text-left font-semibold leading-tight",
            verticalName ? "line-clamp-2" : "truncate",
            CALENDAR_CARD_NAME_TEXT_CLASS
          )}
          title={nameTitle}
        >
          {displayName}
        </h3>
        {!isVacation ? (
          <BookingTypeIcons
            classType={classType}
            vehicleType={vehicleType}
            compact={iconsCompact}
            className={cn("shrink-0", moreThanTwoItems ? "flex flex-col gap-0.5" : "")}
            uniqueKey={`${instructorId}-${studentName}`}
          />
        ) : null}
      </div>

      {/* Third line: Instructor name */}
      {!isVacation && showInstructor && (
        <p
          className={cn(
            "min-w-0 truncate leading-none text-foreground/70",
            CALENDAR_CARD_NAME_TEXT_CLASS
          )}
          title={instructorName}
        >
          {instructorName}
        </p>
      )}
    </div>
  )
}

function BookingCardContent({
  studentName,
  instructorId,
  instructorName,
  classType,
  vehicleType,
  startTime,
  endTime,
  compact = false,
  expanded = false,
  wrapContent = false,
  isVacation = false,
  verticalName = false,
  moreThanTwoItems = false,
  isShortBooking = false,
}: Omit<BookingCardContentProps, "instructorInitials" | "instructorPhotoUrl"> & {
  verticalName?: boolean
  moreThanTwoItems?: boolean
  isShortBooking?: boolean
}) {
  if (wrapContent && expanded) {
    return (
      <WrapHoverBookingContent
        studentName={studentName}
        instructorId={instructorId}
        instructorName={instructorName}
        classType={classType}
        vehicleType={vehicleType}
        startTime={startTime}
        endTime={endTime}
        isVacation={isVacation}
      />
    )
  }

  if (!expanded) {
    return (
      <StackedBookingContent
        studentName={studentName}
        instructorId={instructorId}
        instructorName={instructorName}
        classType={classType}
        vehicleType={vehicleType}
        startTime={startTime}
        endTime={endTime}
        isVacation={isVacation}
        iconsCompact={compact || wrapContent}
        verticalName={verticalName}
        moreThanTwoItems={moreThanTwoItems}
        showInstructor={!isShortBooking}
      />
    )
  }

  return (
    <StackedBookingContent
      studentName={studentName}
      instructorId={instructorId}
      instructorName={instructorName}
      classType={classType}
      vehicleType={vehicleType}
      startTime={startTime}
      endTime={endTime}
      isVacation={isVacation}
      iconsCompact={compact}
      verticalName={false}
      moreThanTwoItems={false}
      showInstructor={true}
    />
  )
}

export function BookingCard({
  studentName,
  instructorId,
  instructorName,
  classType,
  vehicleType,
  startTime,
  endTime,
  status,
  backgroundColor,
  accentColor,
  style,
  compact = false,
  wrapContent = false,
  onClick,
  onDuplicate,
  isVacation = false,
  view = 'day',
}: BookingCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const isHoveredRef = useRef(isHovered)
  const touchStartX = useRef<number>(0)
  const touchStartY = useRef<number>(0)
  const cardRef = useRef<HTMLDivElement>(null)
  const useWrapLayout = wrapContent && !isHovered
  const expandedPosition = getExpandedPosition(style.column, style.columns)
  const wrapHoverExpandedStyle = getWrapHoverExpandedStyle(
    style.column,
    style.columns
  )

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
    const card = cardRef.current
    if (!card) return

    card.addEventListener('touchstart', handleTouchStart, { passive: false, capture: true })
    card.addEventListener('touchmove', handleTouchMove, { passive: false, capture: true })
    card.addEventListener('touchend', handleTouchEnd, { passive: false, capture: true })

    return () => {
      card.removeEventListener('touchstart', handleTouchStart, true)
      card.removeEventListener('touchmove', handleTouchMove, true)
      card.removeEventListener('touchend', handleTouchEnd, true)
    }
  }, [])

  useEffect(() => {
    const handleClickOutside = (event: globalThis.MouseEvent) => {
      if (cardRef.current && !cardRef.current.contains(event.target as Node) && isHovered) {
        event.stopPropagation()
        event.preventDefault()
        setIsHovered(false)
      }
    }

    const handleContextMenu = (event: globalThis.MouseEvent) => {
      if (cardRef.current && !cardRef.current.contains(event.target as Node) && isHovered) {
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
  // Calculate booking duration in minutes from HH:MM format
  const parseTimeToMinutes = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number)
    return hours * 60 + minutes
  }
  const durationMinutes = parseTimeToMinutes(endTime) - parseTimeToMinutes(startTime)
  const isShortBooking = durationMinutes < 60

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
    event.stopPropagation()
    setIsHovered(false)
    onClick?.()
  }

  const articleClassName = (expanded: boolean) =>
    cn(
      "@container box-border flex h-full w-full flex-col rounded-lg border-0 shadow-sm",
      expanded
        ? "overflow-visible"
        : useWrapLayout
          ? "overflow-x-hidden overflow-y-auto"
          : "overflow-hidden",
      hoverTransitionClassName,
      expanded
        ? "gap-2 p-2.5"
        : useWrapLayout
          ? "gap-0.5 p-2"
          : compact
            ? "gap-1 p-3.5"
            : "gap-2 p-5",
      expanded
        ? isHovered
          ? "pointer-events-auto absolute top-0 z-50 scale-100 opacity-100 shadow-lg"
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
      ref={cardRef}
      className={cn(
        "pointer-events-auto absolute booking-card",
        isHovered ? "z-50 overflow-visible" : "z-10"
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
          classType={classType}
          vehicleType={vehicleType}
          startTime={startTime}
          endTime={endTime}
          compact={compact}
          wrapContent={wrapContent}
          expanded={false}
          isVacation={isVacation}
          verticalName={view === 'week' && style.columns > 2}
          moreThanTwoItems={view === 'week' && style.columns > 2}
          isShortBooking={isShortBooking}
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
          left: isHovered
            ? wrapContent
              ? wrapHoverExpandedStyle.left
              : expandedPosition.left
            : "0px",
          width: isHovered
            ? wrapContent
              ? wrapHoverExpandedStyle.width
              : expandedPosition.width
            : "100%",
          minWidth: isHovered && wrapContent ? wrapHoverExpandedStyle.minWidth : undefined,
          minHeight: "100%",
          height: isHovered ? "auto" : "100%",
          ...cardStyle,
        }}
      >
        <BookingCardContent
          studentName={studentName}
          instructorId={instructorId}
          instructorName={instructorName}
          classType={classType}
          vehicleType={vehicleType}
          startTime={startTime}
          endTime={endTime}
          compact={compact}
          wrapContent={wrapContent}
          expanded={true}
          isVacation={isVacation}
          verticalName={false}
          moreThanTwoItems={false}
          isShortBooking={false}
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
