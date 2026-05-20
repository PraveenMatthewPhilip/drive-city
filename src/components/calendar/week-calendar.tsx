import { CalendarTimeGrid } from "@/components/calendar/calendar-time-grid"
import type { ResolvedBooking } from "@/lib/calendar-bookings"
import { addDays, isSameDay, toDateKey } from "@/lib/calendar"
import { cn } from "@/lib/utils"

type WeekCalendarProps = {
  weekStart: Date
  bookings: ResolvedBooking[]
  onSlotClick?: (dateKey: string, startTime: string) => void
  onBookingClick?: (bookingId: string) => void
  onBookingDuplicate?: (bookingId: string) => void
  view?: 'day' | 'week' | 'month'
}

export function WeekCalendar({
  weekStart,
  bookings,
  onSlotClick,
  onBookingClick,
  onBookingDuplicate,
  view = 'week',
}: WeekCalendarProps) {
  const today = new Date()
  const weekDays = Array.from({ length: 7 }, (_, index) =>
    addDays(weekStart, index)
  )
  const dateKeys = weekDays.map((day) => toDateKey(day))

  return (
    <div className="rounded-2xl border border-border bg-background">
      <div className="overflow-x-auto">
        <div className="min-w-[900px]">
          <div
            className="grid border-b border-border"
            style={{
              gridTemplateColumns:
                "64px repeat(7, minmax(0, 1fr))",
            }}
          >
            <div className="sticky left-0 z-10 border-r border-border bg-background" />
            {weekDays.map((day, index) => {
              const isToday = isSameDay(day, today)

              return (
                <div
                  key={toDateKey(day)}
                  className={cn(
                    "border-r border-border px-3 py-3 text-center",
                    index === weekDays.length - 1 && "border-r-0"
                  )}
                >
                  <p className="text-xs text-muted-foreground">
                    {new Intl.DateTimeFormat("en-US", {
                      weekday: "short",
                    }).format(day)}
                  </p>
                  <p
                    className={
                      isToday
                        ? "mx-auto mt-1 flex size-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
                        : "mt-1 text-lg font-semibold"
                    }
                  >
                    {day.getDate()}
                  </p>
                </div>
              )
            })}
          </div>

          <CalendarTimeGrid
            dateKeys={dateKeys}
            bookings={bookings}
            wrapBookingContent
            onSlotClick={onSlotClick}
            onBookingClick={onBookingClick}
            onBookingDuplicate={onBookingDuplicate}
            view={view}
          />
        </div>
      </div>
    </div>
  )
}
