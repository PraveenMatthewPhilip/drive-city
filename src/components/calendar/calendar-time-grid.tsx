import { Fragment, useMemo, useState, useRef } from "react"

import { DayBookingsOverlay } from "@/components/calendar/day-bookings-overlay"
import { VacationBar } from "@/components/calendar/vacation-bar"
import {
  CALENDAR_END_HOUR,
  CALENDAR_START_HOUR,
  formatHourLabel,
  formatHourValue,
  getCalendarGridHeight,
  getCalendarHours,
  getTimeGridTemplateColumns,
  toDateKey,
} from "@/lib/calendar"
import type { ResolvedBooking } from "@/lib/calendar-bookings"
import { getClassesForDate } from "@/lib/calendar-bookings"
import { cn } from "@/lib/utils"

const timeCellClassName =
  "box-border sticky left-0 z-50 flex h-16 items-start justify-end border-b border-r border-border bg-background pt-1 pr-2 text-xs text-muted-foreground"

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
  const [isDragging, setIsDragging] = useState(false)
  const [selectionStart, setSelectionStart] = useState<{ dateKey: string; hour: number } | null>(null)
  const [selectionEnd, setSelectionEnd] = useState<{ dateKey: string; hour: number } | null>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const hours = getCalendarHours()
  const gridHeight = getCalendarGridHeight()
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
    const pixelsPerHour = 64 // h-16 = 64px
    const topPosition = hoursSinceGridStart * pixelsPerHour

    return {
      top: topPosition,
      dayIndex: todayIndex,
    }
  }, [dateKeys])

  const handleSlotMouseDown = (dateKey: string, hour: number) => {
    if (!selectableMode) return
    setIsDragging(true)
    setSelectionStart({ dateKey, hour })
    setSelectionEnd({ dateKey, hour })
  }

  const handleSlotMouseEnter = (dateKey: string, hour: number) => {
    if (!selectableMode || !isDragging) return
    setSelectionEnd({ dateKey, hour })
  }

  const handleMouseUp = () => {
    if (!selectableMode || !isDragging || !selectionStart || !selectionEnd) return

    const startHour = Math.min(selectionStart.hour, selectionEnd.hour)
    const endHour = Math.max(selectionStart.hour, selectionEnd.hour)
    const selectedDateKey = selectionStart.dateKey

    if (onSelectSlot && startHour !== endHour) {
      const startTime = formatHourValue(startHour)
      const endTime = formatHourValue(endHour + 1)
      onSelectSlot(selectedDateKey, startTime, endTime)
    }

    setIsDragging(false)
    setSelectionStart(null)
    setSelectionEnd(null)
  }

  const getSelectedSlots = () => {
    if (!selectionStart || !selectionEnd || !isDragging) return new Set<string>()

    const startHour = Math.min(selectionStart.hour, selectionEnd.hour)
    const endHour = Math.max(selectionStart.hour, selectionEnd.hour)
    const selectedDateKey = selectionStart.dateKey

    const selected = new Set<string>()
    for (let hour = startHour; hour <= endHour; hour++) {
      selected.add(`${selectedDateKey}-${hour}`)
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
          {hours.map((hour) => (
            <Fragment key={hour}>
              <div className={timeCellClassName}>{formatHourLabel(hour)}</div>
              {dateKeys.map((dateKey, dayIndex) => {
                const slotKey = `${dateKey}-${hour}`
                const isSelected = selectedSlots.has(slotKey)

                return (
                  <button
                    key={slotKey}
                    type="button"
                    onClick={() => onSlotClick?.(dateKey, formatHourValue(hour))}
                    onMouseDown={() => handleSlotMouseDown(dateKey, hour)}
                    onMouseEnter={() => handleSlotMouseEnter(dateKey, hour)}
                    className={cn(
                      slotCellClassName,
                      dayIndex === dateKeys.length - 1 && "border-r-0",
                      onSlotClick && "cursor-pointer hover:bg-muted/40",
                      selectableMode && "cursor-crosshair",
                      isSelected && "bg-primary/20"
                    )}
                    aria-label={
                      onSlotClick
                        ? `Create class on ${dateKey} at ${formatHourLabel(hour)}`
                        : `${dateKey} at ${formatHourLabel(hour)}`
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
