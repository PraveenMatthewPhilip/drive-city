import { Fragment } from "react"

import { BookingChip } from "@/components/calendar/booking-chip"
import { VacationBarChip } from "@/components/calendar/vacation-bar"
import {
  getMonthCalendarDays,
  isSameDay,
  isSameMonth,
  toDateKey,
} from "@/lib/calendar"
import type { ResolvedBooking } from "@/lib/calendar-bookings"
import { getClassesForDate } from "@/lib/calendar-bookings"
import { layoutVacationSpans } from "@/lib/calendar-vacations"
import { useLocale } from "@/lib/i18n"
import { cn } from "@/lib/utils"

type MonthCalendarProps = {
  monthDate: Date
  bookings: ResolvedBooking[]
  onSelectDay?: (date: Date) => void
  onBookingClick?: (bookingId: string) => void
  onBookingDuplicate?: (bookingId: string) => void
  onSlotClick?: (dateKey: string, startTime: string) => void
}

function getWeekdayLabels(locale: string) {
  const base = new Date(2024, 0, 1) // Monday
  return Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(locale, { weekday: "short" }).format(
      new Date(base.getTime() + i * 86400000)
    )
  )
}

export function MonthCalendar({
  monthDate,
  bookings,
  onSelectDay,
  onBookingClick,
  onBookingDuplicate,
  onSlotClick,
}: MonthCalendarProps) {
  const locale = useLocale()
  const intlLocale = locale === "de" ? "de-DE" : "en-US"
  const weekdayLabels = getWeekdayLabels(intlLocale)
  const today = new Date()
  const days = getMonthCalendarDays(monthDate)
  const weeks = Array.from({ length: 6 }, (_, index) =>
    days.slice(index * 7, index * 7 + 7)
  )

  return (
    <div className="bg-background">
      <div className="sticky top-[5.5rem] z-30 bg-background">
        <div className="grid grid-cols-7 rounded-t-2xl border border-border bg-background">
          {weekdayLabels.map((label) => (
            <div
              key={label}
              className="border-r border-border px-2 py-3 text-center text-xs font-medium text-muted-foreground last:border-r-0"
            >
              {label}
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-b-2xl border-x border-b border-border">
        {weeks.map((weekDays, weekIndex) => {
          const weekDateKeys = weekDays.map((day) => toDateKey(day))
          const vacationSpans = layoutVacationSpans(bookings, weekDateKeys)
          const maxRow =
            vacationSpans.length > 0
              ? Math.max(...vacationSpans.map((span) => span.row))
              : -1
          const vacationRowCount = maxRow + 1

          return (
            <Fragment key={weekIndex}>
              {vacationSpans.length > 0 ? (
                <div className="grid grid-cols-7 border-b border-border px-1.5 pt-1.5">
                  <div
                    className="col-span-7 grid gap-1"
                    style={{
                      gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
                      gridTemplateRows: `repeat(${vacationRowCount}, auto)`,
                    }}
                  >
                    {vacationSpans.map(
                      ({ vacation, startColumn, endColumn, row }) => (
                        <VacationBarChip
                          key={`${vacation.id}-${weekIndex}`}
                          vacation={vacation}
                          style={{
                            gridColumn: `${startColumn + 1} / ${endColumn + 2}`,
                            gridRow: row + 1,
                          }}
                          onClick={
                            onBookingClick
                              ? () => onBookingClick(vacation.id)
                              : undefined
                          }
                        />
                      )
                    )}
                  </div>
                </div>
              ) : null}

              <div className="grid grid-cols-7">
                {weekDays.map((day, dayIndex) => {
                  const dateKey = toDateKey(day)
                  const dayClasses = getClassesForDate(bookings, dateKey)
                  const inCurrentMonth = isSameMonth(day, monthDate)
                  const isToday = isSameDay(day, today)
                  const visibleEntries = dayClasses.slice(0, 3)
                  const hiddenCount = dayClasses.length - visibleEntries.length
                  const isLastColumn = dayIndex === 7 - 1
                  const isLastWeek = weekIndex === weeks.length - 1

                  return (
                    <div
                      key={dateKey}
                      className={cn(
                        "flex min-h-28 flex-col border-r border-b border-border p-2",
                        isLastColumn && "border-r-0",
                        isLastWeek && "border-b-0",
                        !inCurrentMonth && "bg-muted/20 text-muted-foreground",
                        onSlotClick && "cursor-pointer hover:bg-muted/30"
                      )}
                      onClick={() => {
                        if (onSlotClick) {
                          onSlotClick(dateKey, "09:00")
                        }
                      }}
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onSelectDay?.(day)
                        }}
                        className="inline-flex w-fit rounded-full transition-colors hover:bg-muted/40"
                      >
                        <span
                          className={cn(
                            "inline-flex size-7 items-center justify-center text-sm font-medium",
                            isToday &&
                              "rounded-full bg-primary text-primary-foreground"
                          )}
                        >
                          {day.getDate()}
                        </span>
                      </button>

                      <div className="mt-2 flex flex-1 flex-col gap-1">
                        {visibleEntries.map((booking) => (
                          <div
                            key={booking.id}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <BookingChip
                              studentName={booking.studentName}
                              instructorId={booking.instructorId}
                              instructorName={booking.instructorName}
                              classType={booking.classType}
                              vehicleType={booking.vehicleType}
                              vehicleName={booking.vehicleName}
                              startTime={booking.startTime}
                              endTime={booking.endTime}
                              accentColor={booking.accentColor}
                              status={booking.status}
                              paid={booking.paid}
                              onClick={() => onBookingClick?.(booking.id)}
                              onDuplicate={
                                onBookingDuplicate
                                  ? () => onBookingDuplicate(booking.id)
                                  : undefined
                              }
                            />
                          </div>
                        ))}
                        {hiddenCount > 0 ? (
                          <p className="px-1 text-[11px] text-muted-foreground">
                            +{hiddenCount} more
                          </p>
                        ) : null}
                      </div>
                    </div>
                  )
                })}
              </div>
            </Fragment>
          )
        })}
      </div>
    </div>
  )
}
