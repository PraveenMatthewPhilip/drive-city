import { BookingChip } from "@/components/calendar/booking-chip"
import {
  getMonthCalendarDays,
  isSameDay,
  isSameMonth,
  toDateKey,
} from "@/lib/calendar"
import type { ResolvedBooking } from "@/lib/calendar-bookings"
import { getClassesForDate, getVacationsForDate } from "@/lib/calendar-bookings"
import { cn } from "@/lib/utils"

type MonthCalendarProps = {
  monthDate: Date
  bookings: ResolvedBooking[]
  onSelectDay?: (date: Date) => void
  onBookingClick?: (bookingId: string) => void
  onSelectStudent?: (studentId: string) => void
  onBookingDuplicate?: (bookingId: string) => void
}

const weekdayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

export function MonthCalendar({
  monthDate,
  bookings,
  onSelectDay,
  onBookingClick,
  onSelectStudent,
  onBookingDuplicate,
}: MonthCalendarProps) {
  const today = new Date()
  const days = getMonthCalendarDays(monthDate)

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-background">
      <div className="grid grid-cols-7 border-b border-border">
        {weekdayLabels.map((label) => (
          <div
            key={label}
            className="border-r border-border px-2 py-3 text-center text-xs font-medium text-muted-foreground last:border-r-0"
          >
            {label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {days.map((day, index) => {
          const dateKey = toDateKey(day)
          const dayVacations = getVacationsForDate(bookings, dateKey)
          const dayClasses = getClassesForDate(bookings, dateKey)
          const dayEntries = [...dayVacations, ...dayClasses]
          const inCurrentMonth = isSameMonth(day, monthDate)
          const isToday = isSameDay(day, today)
          const visibleEntries = dayEntries.slice(0, 3)
          const hiddenCount = dayEntries.length - visibleEntries.length
          const isLastColumn = index % 7 === 6

          return (
            <div
              key={dateKey}
              className={cn(
                "flex min-h-28 flex-col border-b border-r border-border p-2",
                isLastColumn && "border-r-0",
                !inCurrentMonth && "bg-muted/20 text-muted-foreground"
              )}
            >
              <button
                type="button"
                onClick={() => onSelectDay?.(day)}
                className="inline-flex w-fit rounded-full transition-colors hover:bg-muted/40"
              >
                <span
                  className={cn(
                    "inline-flex size-7 items-center justify-center text-sm font-medium",
                    isToday && "rounded-full bg-primary text-primary-foreground"
                  )}
                >
                  {day.getDate()}
                </span>
              </button>

              <div className="mt-2 flex flex-1 flex-col gap-1">
                {visibleEntries.map((booking) => (
                  <BookingChip
                    key={booking.id}
                    studentName={
                      booking.kind === "vacation"
                        ? `Vacation · ${booking.instructorName}`
                        : booking.studentName
                    }
                    classType={booking.classType}
                    vehicleType={booking.vehicleType}
                    startTime={booking.startTime}
                    endTime={booking.endTime}
                    backgroundColor={booking.backgroundColor}
                    accentColor={booking.accentColor}
                    status={booking.status}
                    isVacation={booking.kind === "vacation"}
                    onClick={() => onBookingClick?.(booking.id)}
                    onStudentClick={
                      booking.studentId
                        ? () => onSelectStudent?.(booking.studentId!)
                        : undefined
                    }
                    onDuplicate={
                      booking.kind === "vacation" || !onBookingDuplicate
                        ? undefined
                        : () => onBookingDuplicate(booking.id)
                    }
                  />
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
    </div>
  )
}
