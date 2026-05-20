import { useMemo } from "react"

import { BookingCard } from "@/components/calendar/booking-card"
import { getCalendarGridHeight } from "@/lib/calendar"
import { layoutDayBookings } from "@/lib/calendar-layout"
import type { ResolvedBooking } from "@/lib/calendar-bookings"

type DayBookingsOverlayProps = {
  bookings: ResolvedBooking[]
  onBookingClick?: (bookingId: string) => void
  onSelectStudent?: (studentId: string) => void
  onBookingDuplicate?: (bookingId: string) => void
}

export function DayBookingsOverlay({
  bookings,
  onBookingClick,
  onSelectStudent,
  onBookingDuplicate,
}: DayBookingsOverlayProps) {
  const layouts = useMemo(() => layoutDayBookings(bookings), [bookings])
  const gridHeight = getCalendarGridHeight()

  return (
    <div
      className="relative pointer-events-none"
      style={{ height: gridHeight }}
    >
      {bookings.map((booking) => {
        const layout = layouts.get(booking.id)

        if (!layout) {
          return null
        }

        return (
          <BookingCard
            key={booking.id}
            studentName={booking.studentName}
            instructorId={booking.instructorId}
            instructorName={booking.instructorName}
            instructorInitials={booking.instructorInitials}
            classType={booking.classType}
            vehicleType={booking.vehicleType}
            startTime={booking.startTime}
            endTime={booking.endTime}
            status={booking.status}
            backgroundColor={booking.backgroundColor}
            accentColor={booking.accentColor}
            style={layout}
            compact={layout.columns > 1}
            onClick={() => onBookingClick?.(booking.id)}
            onStudentClick={
              booking.studentId
                ? () => onSelectStudent?.(booking.studentId!)
                : undefined
            }
            onDuplicate={
              onBookingDuplicate
                ? () => onBookingDuplicate(booking.id)
                : undefined
            }
          />
        )
      })}
    </div>
  )
}
