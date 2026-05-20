import { useState, type KeyboardEvent, type MouseEvent } from "react"

import { BookingContextMenu } from "@/components/calendar/booking-context-menu"
import { InstructorAvatar } from "@/components/calendar/booking-avatar-group"
import { BookingTypeIcons } from "@/components/calendar/booking-type-icons"
import {
  CALENDAR_BOOKING_INSET,
  CALENDAR_CARD_META_TEXT_CLASS,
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
  wrapContent?: boolean
  isVacation?: boolean
  onClick?: () => void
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
  wrapContent: boolean
  expanded: boolean
  isVacation?: boolean
}

function StudentNameHeading({
  studentName,
  instructorName,
  isVacation,
  expanded,
}: {
  studentName: string
  instructorName: string
  isVacation: boolean
  expanded: boolean
}) {
  const title = isVacation ? `${studentName} · ${instructorName}` : studentName

  return (
    <h3
      className={cn(
        "text-left font-semibold leading-tight",
        CALENDAR_CARD_NAME_TEXT_CLASS,
        expanded
          ? "min-w-0 flex-1 whitespace-normal"
          : "w-full break-words whitespace-normal"
      )}
      title={title}
    >
      {studentName}
    </h3>
  )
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
  instructorInitials,
  classType,
  vehicleType,
  startTime,
  endTime,
  isVacation = false,
}: Omit<BookingCardContentProps, "compact" | "expanded" | "wrapContent">) {
  return (
    <StackedBookingContent
      studentName={studentName}
      instructorId={instructorId}
      instructorName={instructorName}
      instructorInitials={instructorInitials}
      classType={classType}
      vehicleType={vehicleType}
      startTime={startTime}
      endTime={endTime}
      isVacation={isVacation}
      iconsCompact={false}
    />
  )
}

function VerticalWordStack({
  text,
  className,
}: {
  text: string
  className?: string
}) {
  const words = text.trim().split(/\s+/).filter(Boolean)

  if (words.length === 0) {
    return null
  }

  return (
    <span className={cn("flex w-full min-w-0 flex-col", className)}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className="block max-w-full break-words">
          {word}
        </span>
      ))}
    </span>
  )
}

type StackedBookingContentProps = Omit<
  BookingCardContentProps,
  "compact" | "expanded" | "wrapContent"
> & {
  iconsCompact?: boolean
  stackWords?: boolean
}

function StackedBookingContent({
  studentName,
  instructorId,
  instructorName,
  instructorInitials,
  classType,
  vehicleType,
  startTime,
  endTime,
  isVacation = false,
  iconsCompact = true,
  stackWords = false,
}: StackedBookingContentProps) {
  const nameTitle = isVacation
    ? `${studentName} · ${instructorName}`
    : studentName
  const metaText = isVacation
    ? instructorName
    : formatCalendarTime(startTime, endTime)

  return (
    <div className="@container flex h-full min-h-0 w-full flex-col items-start gap-0.5">
      <div className="flex w-full min-w-0 flex-col items-start gap-0.5 @min-[4.5rem]:flex-row @min-[4.5rem]:items-center @min-[4.5rem]:gap-1">
        <h3
          className={cn(
            "min-w-0 flex-1 text-left font-semibold leading-tight break-words",
            CALENDAR_CARD_NAME_TEXT_CLASS
          )}
          title={nameTitle}
        >
          {stackWords ? (
            <VerticalWordStack text={studentName} />
          ) : (
            studentName
          )}
        </h3>
        {!isVacation ? (
          <BookingTypeIcons
            classType={classType}
            vehicleType={vehicleType}
            compact={iconsCompact}
            className="shrink-0"
          />
        ) : null}
      </div>
      <div className="flex w-full min-w-0 items-center gap-1.5">
        <InstructorAvatar
          instructorId={instructorId}
          instructorName={instructorName}
          instructorInitials={instructorInitials}
          compact={iconsCompact}
          className="shrink-0"
        />
        <p
          className={cn(
            "min-w-0 flex-1 truncate leading-tight text-foreground/80",
            CALENDAR_CARD_META_TEXT_CLASS
          )}
          title={metaText}
        >
          {metaText}
        </p>
      </div>
    </div>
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
  wrapContent,
  expanded,
  isVacation = false,
}: BookingCardContentProps) {
  if (wrapContent && expanded) {
    return (
      <WrapHoverBookingContent
        studentName={studentName}
        instructorId={instructorId}
        instructorName={instructorName}
        instructorInitials={instructorInitials}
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
        instructorInitials={instructorInitials}
        classType={classType}
        vehicleType={vehicleType}
        startTime={startTime}
        endTime={endTime}
        isVacation={isVacation}
        iconsCompact={compact || wrapContent}
        stackWords={wrapContent}
      />
    )
  }

  return (
    <div className="@container flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 space-y-0.5">
        <div className="flex w-full min-w-0 flex-col items-start gap-0.5 @min-[4.5rem]:flex-row @min-[4.5rem]:items-center @min-[4.5rem]:gap-1">
          <StudentNameHeading
            studentName={studentName}
            instructorName={instructorName}
            isVacation={isVacation}
            expanded={expanded}
          />
          {!isVacation ? (
            <BookingTypeIcons
              classType={classType}
              vehicleType={vehicleType}
              className="shrink-0"
            />
          ) : null}
        </div>
        <div className="flex w-full min-w-0 items-center gap-1.5">
          <InstructorAvatar
            instructorId={instructorId}
            instructorName={instructorName}
            instructorInitials={instructorInitials}
            className="shrink-0"
          />
          <p
            className={cn(
              CALENDAR_CARD_META_TEXT_CLASS,
              "min-w-0 flex-1 truncate text-foreground/80"
            )}
            title={
              isVacation
                ? `${instructorName} · ${formatCalendarTime(startTime, endTime)}`
                : formatCalendarTime(startTime, endTime)
            }
          >
            {isVacation
              ? `${instructorName} · ${formatCalendarTime(startTime, endTime)}`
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
  wrapContent = false,
  isVacation = false,
  onClick,
  onDuplicate,
}: BookingCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const useWrapLayout = wrapContent && !isHovered
  const expandedPosition = getExpandedPosition(style.column, style.columns)
  const wrapHoverExpandedStyle = getWrapHoverExpandedStyle(
    style.column,
    style.columns
  )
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
      "@container box-border flex h-full w-full flex-col rounded-lg border shadow-sm",
      expanded && wrapContent
        ? "overflow-visible"
        : useWrapLayout
          ? "overflow-x-hidden overflow-y-auto"
          : "overflow-hidden",
      hoverTransitionClassName,
      expanded
        ? wrapContent
          ? "gap-1 p-2"
          : "gap-2 p-3"
        : useWrapLayout
          ? "gap-0.5 p-1"
          : compact
            ? "gap-1 p-2"
            : "gap-2 p-3",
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
          instructorInitials={instructorInitials}
          classType={classType}
          vehicleType={vehicleType}
          startTime={startTime}
          endTime={endTime}
          compact={compact}
          wrapContent={wrapContent}
          expanded={false}
          isVacation={isVacation}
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
          instructorInitials={instructorInitials}
          classType={classType}
          vehicleType={vehicleType}
          startTime={startTime}
          endTime={endTime}
          compact={false}
          wrapContent={wrapContent}
          expanded
          isVacation={isVacation}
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
