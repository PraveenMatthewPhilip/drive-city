import { Fragment } from "react"

import { DayBookingsOverlay } from "@/components/calendar/day-bookings-overlay"
import { VacationBar } from "@/components/calendar/vacation-bar"
import {
  formatHourLabel,
  formatHourValue,
  getCalendarGridHeight,
  getCalendarHours,
  getTimeGridTemplateColumns,
} from "@/lib/calendar"
import type { ResolvedBooking } from "@/lib/calendar-bookings"
import { getClassesForDate } from "@/lib/calendar-bookings"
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
      </div>
    </div>
  )
}
