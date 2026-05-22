import { Fragment, useMemo } from "react"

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
}

export function CalendarTimeGrid({
  dateKeys,
  bookings,
  wrapBookingContent = false,
  onSlotClick,
  onBookingClick,
  onBookingDuplicate,
  view = 'day',
}: CalendarTimeGridProps) {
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

  return (
    <div>
      <VacationBar
        dateKeys={dateKeys}
        bookings={bookings}
        onVacationClick={onBookingClick}
      />

      <div className="relative" style={{ height: gridHeight }}>
        <div
          className="grid"
          style={{ gridTemplateColumns }}
        >
          {hours.map((hour) => (
            <Fragment key={hour}>
              <div className={timeCellClassName}>{formatHourLabel(hour)}</div>
              {dateKeys.map((dateKey, dayIndex) => (
                <button
                  key={`${dateKey}-${hour}`}
                  type="button"
                  onClick={() => onSlotClick?.(dateKey, formatHourValue(hour))}
                  className={cn(
                    slotCellClassName,
                    dayIndex === dateKeys.length - 1 && "border-r-0",
                    onSlotClick && "cursor-pointer hover:bg-muted/40"
                  )}
                  aria-label={
                    onSlotClick
                      ? `Create class on ${dateKey} at ${formatHourLabel(hour)}`
                      : `${dateKey} at ${formatHourLabel(hour)}`
                  }
                />
              ))}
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
