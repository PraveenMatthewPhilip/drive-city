import { useCallback, useRef, useEffect } from "react"
import { CalendarTimeGrid } from "@/components/calendar/calendar-time-grid"
import type { ResolvedBooking } from "@/lib/calendar-bookings"
import { addDays, isSameDay, toDateKey } from "@/lib/calendar"
import { useLocale } from "@/lib/i18n"
import { cn } from "@/lib/utils"

type WeekCalendarProps = {
  weekStart: Date
  bookings: ResolvedBooking[]
  onSlotClick?: (dateKey: string, startTime: string) => void
  onBookingClick?: (bookingId: string) => void
  onBookingDuplicate?: (bookingId: string) => void
  view?: 'day' | 'week' | 'month'
  selectableMode?: boolean
  onSelectSlot?: (dateKey: string, startTime: string, endTime: string) => void
}

export function WeekCalendar({
  weekStart,
  bookings,
  onSlotClick,
  onBookingClick,
  onBookingDuplicate,
  view = 'week',
  selectableMode = false,
  onSelectSlot,
}: WeekCalendarProps) {
  const locale = useLocale()
  const intlLocale = locale === "de" ? "de-DE" : "en-US"
  const today = new Date()
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const headerScrollRef = useRef<HTMLDivElement>(null)
  const weekDays = Array.from({ length: 7 }, (_, index) =>
    addDays(weekStart, index)
  )
  const dateKeys = weekDays.map((day) => toDateKey(day))

  const syncHeaderScroll = useCallback(() => {
    if (headerScrollRef.current && scrollContainerRef.current) {
      headerScrollRef.current.scrollLeft = scrollContainerRef.current.scrollLeft
    }
  }, [])

  useEffect(() => {
    const container = scrollContainerRef.current
    if (!container) return

    const handleTouchStart = (e: TouchEvent) => {
      const target = e.target as HTMLElement
      if (target.closest('.booking-card') || target.closest('.booking-chip')) {
        container.style.overflowX = 'hidden'
      }
    }

    const handleTouchEnd = () => {
      container.style.overflowX = 'auto'
    }

    container.addEventListener('touchstart', handleTouchStart, { passive: true })
    container.addEventListener('touchend', handleTouchEnd, { passive: true })

    return () => {
      container.removeEventListener('touchstart', handleTouchStart)
      container.removeEventListener('touchend', handleTouchEnd)
    }
  }, [])

  const headerGrid = (
    <div
      className="grid"
      style={{ gridTemplateColumns: "64px repeat(7, minmax(0, 1fr))" }}
    >
      <div className="rounded-tl-2xl border-r border-border bg-background py-3" />
      {weekDays.map((day, index) => {
        const isToday = isSameDay(day, today)

        return (
          <div
            key={toDateKey(day)}
            className={cn(
              "border-r border-border px-3 py-3 text-center",
              index === weekDays.length - 1 && "rounded-tr-2xl border-r-0"
            )}
          >
            <p className="text-xs text-muted-foreground">
              {new Intl.DateTimeFormat(intlLocale, {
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
  )

  return (
    <div className="bg-background">
      <div className="sticky top-[5.5rem] z-30 bg-background">
        <div className="rounded-t-2xl border border-border bg-background">
          <div
            ref={headerScrollRef}
            className="overflow-x-auto overscroll-contain [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <div className="min-w-[900px]">{headerGrid}</div>
          </div>
        </div>
      </div>
      <div ref={scrollContainerRef} className="overflow-x-auto overscroll-contain rounded-b-2xl border-x border-b border-border" onScroll={syncHeaderScroll}>
        <div className="min-w-[900px]">
          <CalendarTimeGrid
            dateKeys={dateKeys}
            bookings={bookings}
            wrapBookingContent
            onSlotClick={onSlotClick}
            onBookingClick={onBookingClick}
            onBookingDuplicate={onBookingDuplicate}
            view={view}
            selectableMode={selectableMode}
            onSelectSlot={onSelectSlot}
          />
        </div>
      </div>
    </div>
  )
}
