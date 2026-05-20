import { CalendarTimeGrid } from "@/components/calendar/calendar-time-grid"
import type { ResolvedBooking } from "@/lib/calendar-bookings"
import { isSameDay, toDateKey } from "@/lib/calendar"

type DayCalendarProps = {
  date: Date
  bookings: ResolvedBooking[]
  onSlotClick?: (dateKey: string, startTime: string) => void
  onBookingClick?: (bookingId: string) => void
  onSelectStudent?: (studentId: string) => void
  onBookingDuplicate?: (bookingId: string) => void
}

export function DayCalendar({
  date,
  bookings,
  onSlotClick,
  onBookingClick,
  onSelectStudent,
  onBookingDuplicate,
}: DayCalendarProps) {
  const dateKey = toDateKey(date)
  const today = new Date()

  return (
    <div className="rounded-2xl border border-border bg-background">
      <div className="border-b border-border px-4 py-3 text-center">
        <p className="text-xs text-muted-foreground">
          {new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(date)}
        </p>
        <p
          className={
            isSameDay(date, today)
              ? "mx-auto mt-1 flex size-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
              : "mt-1 text-lg font-semibold"
          }
        >
          {date.getDate()}
        </p>
      </div>

      <CalendarTimeGrid
        dateKeys={[dateKey]}
        bookings={bookings}
        onSlotClick={onSlotClick}
        onBookingClick={onBookingClick}
        onSelectStudent={onSelectStudent}
        onBookingDuplicate={onBookingDuplicate}
      />
    </div>
  )
}
