import { useMemo } from "react"

import { BookingCard } from "@/components/calendar/booking-card"
import { getCalendarGridHeight } from "@/lib/calendar"
import { layoutDayBookings } from "@/lib/calendar-layout"
import type { ResolvedBooking } from "@/lib/calendar-bookings"

type DayBookingsOverlayProps = {
  bookings: ResolvedBooking[]
  wrapContent?: boolean
  onBookingClick?: (bookingId: string) => void
  onBookingDuplicate?: (bookingId: string) => void
  view?: "day" | "week" | "month"
}

export function DayBookingsOverlay({
  bookings,
  wrapContent = false,
  onBookingClick,
  onBookingDuplicate,
  view = "day",
}: DayBookingsOverlayProps) {
  const layouts = useMemo(() => layoutDayBookings(bookings), [bookings])
  const gridHeight = getCalendarGridHeight()

  return (
    <div
      className="pointer-events-none relative"
      style={{ height: gridHeight }}
    >
      {bookings.map((booking) => {
        const layout = layouts.get(booking.id)

        if (!layout) {
          return null
        }

        // Use wrapContent when height is too small (less than 60px) to fit expanded view
        const shouldWrap = wrapContent || layout.height < 60

        return (
          <BookingCard
            key={booking.id}
            studentName={booking.studentName}
            instructorId={booking.instructorId}
            instructorName={booking.instructorName}
            classType={booking.classType}
            vehicleType={booking.vehicleType}
            vehicleName={booking.vehicleName}
            startTime={booking.startTime}
            endTime={booking.endTime}
            status={booking.status}
            paid={booking.paid}
            accentColor={booking.accentColor}
            style={layout}
            compact={layout.columns > 1}
            wrapContent={shouldWrap}
            onClick={() => onBookingClick?.(booking.id)}
            onDuplicate={
              onBookingDuplicate
                ? () => onBookingDuplicate(booking.id)
                : undefined
            }
            view={view}
          />
        )
      })}
    </div>
  )
}
