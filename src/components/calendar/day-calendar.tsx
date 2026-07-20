import { CalendarTimeGrid } from "@/components/calendar/calendar-time-grid"
import type { ResolvedBooking } from "@/lib/calendar-bookings"
import { isSameDay, toDateKey } from "@/lib/calendar"

type DayCalendarProps = {
  date: Date
  bookings: ResolvedBooking[]
  onSlotClick?: (dateKey: string, startTime: string) => void
  onBookingClick?: (bookingId: string) => void
  onBookingDuplicate?: (bookingId: string) => void
  selectableMode?: boolean
  onSelectSlot?: (dateKey: string, startTime: string, endTime: string) => void
}

export function DayCalendar({
  date,
  bookings,
  onSlotClick,
  onBookingClick,
  onBookingDuplicate,
  selectableMode = false,
  onSelectSlot,
}: DayCalendarProps) {
  const dateKey = toDateKey(date)
  const today = new Date()

  return (
    <div className="bg-background">
      <div className="sticky top-[5.5rem] z-30 bg-background">
        <div className="rounded-t-2xl border border-border bg-background px-4 py-3 text-center">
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
      </div>

      <div className="rounded-b-2xl border-x border-b border-border">
      <CalendarTimeGrid
        dateKeys={[dateKey]}
        bookings={bookings}
        wrapBookingContent
        onSlotClick={onSlotClick}
        onBookingClick={onBookingClick}
        onBookingDuplicate={onBookingDuplicate}
        selectableMode={selectableMode}
        onSelectSlot={onSelectSlot}
      />
      </div>
    </div>
  )
}
