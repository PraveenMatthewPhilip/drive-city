import { Fragment, useEffect, useMemo, useState, useRef } from "react"

import { DayBookingsOverlay } from "@/components/calendar/day-bookings-overlay"
import { VacationBar } from "@/components/calendar/vacation-bar"
import {
  CALENDAR_END_HOUR,
  CALENDAR_HOUR_HEIGHT,
  CALENDAR_START_HOUR,
  CALENDAR_TIME_INTERVAL,
  formatHourLabel,
  formatHourValue,
  getCalendarGridHeight,
  getCalendarHours,
  getTimeGridTemplateColumns,
  toDateKey,
} from "@/lib/calendar"
import type { ResolvedBooking } from "@/lib/calendar-bookings"
import { getClassesForDate } from "@/lib/calendar-bookings"
import { useMediaQuery } from "@/lib/hooks/use-media-query"
import { cn } from "@/lib/utils"

const timeCellClassName =
  "box-border sticky left-0 z-10 flex h-16 items-start justify-end border-b border-r border-border bg-background pt-1 pr-2 text-xs text-muted-foreground"

const slotCellClassName =
  "box-border block h-16 w-full appearance-none border-0 border-b border-r border-border bg-background p-0"

type CalendarTimeGridProps = {
  dateKeys: string[]
  bookings: ResolvedBooking[]
  wrapBookingContent?: boolean
  onSlotClick?: (dateKey: string, startTime: string) => void
  onBookingClick?: (bookingId: string) => void
  onBookingDuplicate?: (bookingId: string) => void
  view?: 'day' | 'week' | 'month'
  selectableMode?: boolean
  onSelectSlot?: (dateKey: string, startTime: string, endTime: string) => void
}

export function CalendarTimeGrid({
  dateKeys,
  bookings,
  wrapBookingContent = false,
  onSlotClick,
  onBookingClick,
  onBookingDuplicate,
  view = 'day',
  selectableMode = false,
  onSelectSlot,
}: CalendarTimeGridProps) {
  const isMobile = useMediaQuery("(max-width: 768px)")
  const [isDragging, setIsDragging] = useState(false)
  const [selectionStart, setSelectionStart] = useState<{ dateKey: string; timeSlot: { hour: number; minute: number } } | null>(null)
  const [selectionEnd, setSelectionEnd] = useState<{ dateKey: string; timeSlot: { hour: number; minute: number } } | null>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const intervalMinutes = isMobile ? 60 : CALENDAR_TIME_INTERVAL
  const hours = getCalendarHours(intervalMinutes)
  const gridHeight = getCalendarGridHeight(intervalMinutes)
  const gridTemplateColumns = getTimeGridTemplateColumns(dateKeys.length)

  const currentTimeIndicator = useMemo(() => {
    const now = new Date()
    const todayKey = toDateKey(now)
    const todayIndex = dateKeys.indexOf(todayKey)

    if (todayIndex === -1) return null

    const hoursSinceMidnight = now.getHours() + now.getMinutes() / 60

    // Only show indicator if current time is within visible calendar hours
    if (hoursSinceMidnight < CALENDAR_START_HOUR || hoursSinceMidnight >= CALENDAR_END_HOUR) {
      return null
    }

    const hoursSinceGridStart = hoursSinceMidnight - CALENDAR_START_HOUR
    const pixelsPerHour = CALENDAR_HOUR_HEIGHT * (60 / intervalMinutes)
    const topPosition = hoursSinceGridStart * pixelsPerHour

    return {
      top: topPosition,
      dayIndex: todayIndex,
    }
  }, [dateKeys, intervalMinutes])

  useEffect(() => {
    if (!currentTimeIndicator || !gridRef.current) return

    const gridTop = gridRef.current.getBoundingClientRect().top + window.scrollY
    const scrollTarget = gridTop + currentTimeIndicator.top - window.innerHeight / 3

    window.scrollTo({ top: scrollTarget, behavior: "instant" })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSlotMouseDown = (dateKey: string, timeSlot: { hour: number; minute: number }) => {
    if (!selectableMode) return
    setIsDragging(true)
    setSelectionStart({ dateKey, timeSlot })
    setSelectionEnd({ dateKey, timeSlot })
  }

  const handleSlotMouseEnter = (dateKey: string, timeSlot: { hour: number; minute: number }) => {
    if (!selectableMode || !isDragging) return
    setSelectionEnd({ dateKey, timeSlot })
  }

  const handleMouseUp = () => {
    if (!selectableMode || !isDragging || !selectionStart || !selectionEnd) return

    const startMinutes = selectionStart.timeSlot.hour * 60 + selectionStart.timeSlot.minute
    const endMinutes = selectionEnd.timeSlot.hour * 60 + selectionEnd.timeSlot.minute
    const selectedDateKey = selectionStart.dateKey

    if (onSelectSlot && startMinutes !== endMinutes) {
      const startTime = formatHourValue(selectionStart.timeSlot)
      const endTime = formatHourValue(selectionEnd.timeSlot)
      onSelectSlot(selectedDateKey, startTime, endTime)
    }

    setIsDragging(false)
    setSelectionStart(null)
    setSelectionEnd(null)
  }

  const getSelectedSlots = () => {
    if (!selectionStart || !selectionEnd || !isDragging) return new Set<string>()

    const startMinutes = selectionStart.timeSlot.hour * 60 + selectionStart.timeSlot.minute
    const endMinutes = selectionEnd.timeSlot.hour * 60 + selectionEnd.timeSlot.minute
    const selectedDateKey = selectionStart.dateKey

    const selected = new Set<string>()
    for (let minutes = startMinutes; minutes <= endMinutes; minutes += intervalMinutes) {
      const hour = Math.floor(minutes / 60)
      const minute = minutes % 60
      selected.add(`${selectedDateKey}-${hour}-${minute}`)
    }
    return selected
  }

  const selectedSlots = getSelectedSlots()

  return (
    <div>
      <VacationBar
        dateKeys={dateKeys}
        bookings={bookings}
        onVacationClick={onBookingClick}
      />

      <div className="relative" style={{ height: gridHeight }} onMouseUp={handleMouseUp}>
        <div
          ref={gridRef}
          className="grid"
          style={{ gridTemplateColumns }}
        >
          {hours.map((timeSlot) => (
            <Fragment key={`${timeSlot.hour}-${timeSlot.minute}`}>
              <div className={timeCellClassName}>{formatHourLabel(timeSlot)}</div>
              {dateKeys.map((dateKey, dayIndex) => {
                const slotKey = `${dateKey}-${timeSlot.hour}-${timeSlot.minute}`
                const isSelected = selectedSlots.has(slotKey)

                return (
                  <button
                    key={slotKey}
                    type="button"
                    onClick={() => onSlotClick?.(dateKey, formatHourValue(timeSlot))}
                    onMouseDown={() => handleSlotMouseDown(dateKey, timeSlot)}
                    onMouseEnter={() => handleSlotMouseEnter(dateKey, timeSlot)}
                    className={cn(
                      slotCellClassName,
                      dayIndex === dateKeys.length - 1 && "border-r-0",
                      onSlotClick && "cursor-pointer hover:bg-muted/40",
                      selectableMode && "cursor-crosshair",
                      isSelected && "bg-primary/20"
                    )}
                    aria-label={
                      onSlotClick
                        ? `Create class on ${dateKey} at ${formatHourValue(timeSlot)}`
                        : `${dateKey} at ${formatHourValue(timeSlot)}`
                    }
                  />
                )
              })}
            </Fragment>
          ))}
        </div>

        <div
          className="pointer-events-none absolute inset-0 grid"
          style={{ gridTemplateColumns }}
        >
          <div aria-hidden="true" />
          {dateKeys.map((dateKey) => (
            <DayBookingsOverlay
              key={dateKey}
              bookings={getClassesForDate(bookings, dateKey)}
              wrapContent={wrapBookingContent}
              onBookingClick={onBookingClick}
              onBookingDuplicate={onBookingDuplicate}
              view={view}
            />
          ))}
        </div>

        {currentTimeIndicator && (
          <div
            className="absolute left-0 right-0 z-0 flex items-center transition-all duration-300 ease-in-out"
            style={{ top: currentTimeIndicator.top }}
          >
            <div className="w-12 shrink-0 pr-2 text-xs text-muted-foreground">
              {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            </div>
            <div className="flex-1 border-t-2 border-primary/50" />
          </div>
        )}
      </div>
    </div>
  )
}
