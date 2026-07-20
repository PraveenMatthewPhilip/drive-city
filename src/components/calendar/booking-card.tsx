import {
  useState,
  type KeyboardEvent,
  type MouseEvent,
  useRef,
  useEffect,
} from "react"

import { CheckIcon, EuroIcon, XIcon } from "lucide-react"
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
  vehicleName: string
  startTime: string
  endTime: string
  status: ClassStatus
  paid: boolean
  accentColor: string
  style: BookingLayout
  compact?: boolean
  wrapContent?: boolean
  onClick?: () => void
  onDuplicate?: () => void
  isVacation?: boolean
  view?: "day" | "week" | "month"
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
  classType: LessonClassType
  vehicleType: VehicleType
  vehicleName: string
  startTime: string
  endTime: string
  compact: boolean
  wrapContent: boolean
  expanded: boolean
  status: ClassStatus
  paid: boolean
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

function StatusBadges({
  status,
  paid,
  compact = false,
}: {
  status: ClassStatus
  paid: boolean
  compact?: boolean
}) {
  if (status === "scheduled" && !paid) return null

  return (
    <div
      className={cn(
        "flex shrink-0 items-center gap-0.5",
        compact ? "gap-0.5" : "gap-1"
      )}
    >
      {status === "completed" && (
        <span
          className={cn(
            "inline-flex items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600",
            compact ? "size-4" : "size-5"
          )}
          title="Completed"
        >
          <CheckIcon className={compact ? "size-3" : "size-3.5"} />
        </span>
      )}
      {status === "cancelled" && (
        <span
          className={cn(
            "inline-flex items-center justify-center rounded-full bg-destructive/15 text-destructive",
            compact ? "size-4" : "size-5"
          )}
          title="Cancelled"
        >
          <XIcon className={compact ? "size-3" : "size-3.5"} />
        </span>
      )}
      {paid && (
        <span
          className={cn(
            "inline-flex items-center justify-center rounded-full bg-amber-500/15 text-amber-600",
            compact ? "size-4" : "size-5"
          )}
          title="Paid"
        >
          <EuroIcon className={compact ? "size-3" : "size-3.5"} />
        </span>
      )}
    </div>
  )
}

function WrapHoverBookingContent({
  studentName,
  instructorId,
  instructorName,
  classType,
  vehicleType,
  vehicleName,
  startTime,
  endTime,
  status,
  paid,
  isVacation = false,
}: Omit<BookingCardContentProps, "compact" | "expanded" | "wrapContent">) {
  return (
    <StackedBookingContent
      studentName={studentName}
      instructorId={instructorId}
      instructorName={instructorName}
      classType={classType}
      vehicleType={vehicleType}
      vehicleName={vehicleName}
      startTime={startTime}
      endTime={endTime}
      status={status}
      paid={paid}
      isVacation={isVacation}
      iconsCompact={false}
      showInstructor={true}
      showStatus={true}
    />
  )
}

type StackedBookingContentProps = Omit<
  BookingCardContentProps,
  "compact" | "expanded" | "wrapContent" | "verticalName"
> & {
  iconsCompact?: boolean
  moreThanTwoItems?: boolean
  showInstructor?: boolean
  showStatus?: boolean
}

function StackedBookingContent({
  studentName,
  instructorId,
  instructorName,
  classType,
  vehicleType,
  vehicleName,
  startTime,
  endTime,
  status,
  paid,
  isVacation = false,
  iconsCompact = true,
  moreThanTwoItems = false,
  showInstructor = true,
  showStatus = false,
}: StackedBookingContentProps) {
  const nameTitle = isVacation
    ? `${studentName} · ${instructorName}`
    : studentName
  const timeText = formatCalendarTime(startTime, endTime)
  const displayName = moreThanTwoItems
    ? studentName.split(/\s+/)[0]
    : studentName

  return (
    <div className="@container flex min-h-0 w-full flex-col items-start gap-0.5">
      {/* First line: Time + status */}
      <div className="flex w-full min-w-0 items-center justify-between gap-1">
        {!isVacation ? (
          <p
            className={cn(
              "min-w-0 font-mono text-[10px] leading-none font-medium break-words text-muted-foreground tabular-nums",
              CALENDAR_CARD_NAME_TEXT_CLASS
            )}
            title={timeText}
          >
            {timeText}
          </p>
        ) : (
          <p
            className={cn(
              "min-w-0 text-[10px] leading-none font-medium break-words text-muted-foreground",
              CALENDAR_CARD_NAME_TEXT_CLASS
            )}
            title={instructorName}
          >
            {instructorName}
          </p>
        )}
        {showStatus && !isVacation && (
          <StatusBadges status={status} paid={paid} compact={iconsCompact} />
        )}
      </div>

      {/* Second line: Student name and class icons */}
      <div className="flex w-full min-w-0 flex-col items-start gap-1.5">
        <h3
          className={cn(
            "w-full min-w-0 text-left leading-tight font-semibold break-words text-foreground",
            CALENDAR_CARD_NAME_TEXT_CLASS,
            status === "cancelled" && "line-through decoration-foreground/30"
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
            className={cn(
              "shrink-0",
              moreThanTwoItems ? "flex flex-col gap-0.5" : ""
            )}
            uniqueKey={`${instructorId}-${studentName}`}
          />
        ) : null}
        {!isVacation && vehicleName && (
          <p
            className={cn(
              "w-full min-w-0 text-[10px] leading-none break-words text-muted-foreground",
              CALENDAR_CARD_NAME_TEXT_CLASS
            )}
            title={vehicleName}
          >
            {vehicleName}
          </p>
        )}
      </div>

      {/* Third line: Instructor name */}
      {!isVacation && showInstructor && (
        <p
          className={cn(
            "w-full min-w-0 text-[10px] leading-none break-words text-muted-foreground",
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
  vehicleName,
  startTime,
  endTime,
  compact = false,
  expanded = false,
  wrapContent = false,
  status,
  paid,
  isVacation = false,
  moreThanTwoItems = false,
  isShortBooking = false,
}: BookingCardContentProps & {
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
        vehicleName={vehicleName}
        startTime={startTime}
        endTime={endTime}
        status={status}
        paid={paid}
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
        vehicleName={vehicleName}
        startTime={startTime}
        endTime={endTime}
        status={status}
        paid={paid}
        isVacation={isVacation}
        iconsCompact={compact || wrapContent}
        moreThanTwoItems={moreThanTwoItems}
        showInstructor={!isShortBooking}
        showStatus={!compact && !wrapContent}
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
      vehicleName={vehicleName}
      startTime={startTime}
      endTime={endTime}
      status={status}
      paid={paid}
      isVacation={isVacation}
      iconsCompact={compact}
      moreThanTwoItems={false}
      showInstructor={true}
      showStatus={true}
    />
  )
}

export function BookingCard({
  studentName,
  instructorId,
  instructorName,
  classType,
  vehicleType,
  vehicleName,
  startTime,
  endTime,
  status,
  paid,
  accentColor,
  style,
  compact = false,
  wrapContent = false,
  onClick,
  onDuplicate,
  isVacation = false,
  view = "day",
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

    card.addEventListener("touchstart", handleTouchStart, {
      passive: false,
      capture: true,
    })
    card.addEventListener("touchmove", handleTouchMove, {
      passive: false,
      capture: true,
    })
    card.addEventListener("touchend", handleTouchEnd, {
      passive: false,
      capture: true,
    })

    return () => {
      card.removeEventListener("touchstart", handleTouchStart, true)
      card.removeEventListener("touchmove", handleTouchMove, true)
      card.removeEventListener("touchend", handleTouchEnd, true)
    }
  }, [])

  useEffect(() => {
    const handleClickOutside = (event: globalThis.MouseEvent) => {
      if (
        cardRef.current &&
        !cardRef.current.contains(event.target as Node) &&
        isHovered
      ) {
        event.stopPropagation()
        event.preventDefault()
        setIsHovered(false)
      }
    }

    const handleContextMenu = (event: globalThis.MouseEvent) => {
      if (
        cardRef.current &&
        !cardRef.current.contains(event.target as Node) &&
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
  // Calculate booking duration in minutes from HH:MM format
  const parseTimeToMinutes = (time: string) => {
    const [hours, minutes] = time.split(":").map(Number)
    return hours * 60 + minutes
  }
  const durationMinutes =
    parseTimeToMinutes(endTime) - parseTimeToMinutes(startTime)
  const isShortBooking = durationMinutes < 60
  const isExam = classType === "pruefung"

  const cardStyle = {
    backgroundColor: isExam
      ? "color-mix(in srgb, var(--card) 92%, rgb(20 184 166))"
      : "var(--card)",
    borderLeftColor: accentColor,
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
      "@container box-border flex w-full flex-col rounded-lg border border-l-[3px] shadow-sm",
      expanded ? "h-auto overflow-visible" : "h-full overflow-hidden",
      hoverTransitionClassName,
      expanded
        ? "gap-2 p-3"
        : useWrapLayout
          ? "gap-1 p-2"
          : compact
            ? "gap-1 p-2.5"
            : "gap-1.5 p-3",
      expanded
        ? isHovered
          ? "pointer-events-auto absolute top-0 z-50 scale-100 opacity-100 shadow-xl"
          : "pointer-events-none absolute top-0 z-0 scale-[0.98] opacity-0 shadow-sm"
        : isHovered
          ? "pointer-events-none opacity-0"
          : cn(
              status === "completed" && "opacity-80",
              status === "cancelled" &&
                "line-through decoration-foreground/40 opacity-50",
              onClick && "hover:border-border/80 hover:shadow-md"
            )
    )

  const card = (
    <div
      ref={cardRef}
      className={cn(
        "booking-card pointer-events-auto absolute",
        isHovered ? "z-50 overflow-visible" : "z-10"
      )}
      style={{
        top: style.top,
        left: style.left,
        width: style.width,
        height: style.height,
        minHeight: style.height,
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
          vehicleName={vehicleName}
          startTime={startTime}
          endTime={endTime}
          compact={compact}
          wrapContent={wrapContent}
          expanded={false}
          status={status}
          paid={paid}
          isVacation={isVacation}
          moreThanTwoItems={view === "week" && style.columns > 2}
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
          minWidth:
            isHovered && wrapContent
              ? wrapHoverExpandedStyle.minWidth
              : undefined,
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
          vehicleName={vehicleName}
          startTime={startTime}
          endTime={endTime}
          compact={compact}
          wrapContent={wrapContent}
          expanded={true}
          status={status}
          paid={paid}
          isVacation={isVacation}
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
