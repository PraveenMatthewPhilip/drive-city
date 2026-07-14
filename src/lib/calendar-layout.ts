import {
  CALENDAR_BOOKING_GAP,
  CALENDAR_BOOKING_INSET,
  CALENDAR_BOOKING_VERTICAL_GAP,
  CALENDAR_END_HOUR,
  CALENDAR_HOUR_HEIGHT,
  CALENDAR_START_HOUR,
  CALENDAR_TIME_INTERVAL,
  timeToMinutes,
} from "@/lib/calendar"

const PIXELS_PER_HOUR = CALENDAR_HOUR_HEIGHT * (60 / CALENDAR_TIME_INTERVAL)

export type BookingLayout = {
  top: number
  height: number
  left: string
  width: string
  column: number
  columns: number
}

type TimedBooking = {
  id: string
  startTime: string
  endTime: string
}

function getTopAndHeight(startTime: string, endTime: string) {
  const startMinutes = timeToMinutes(startTime)
  const endMinutes = timeToMinutes(endTime)
  const gridStartMinutes = CALENDAR_START_HOUR * 60
  const gridEndMinutes = CALENDAR_END_HOUR * 60

  const top =
    ((startMinutes - gridStartMinutes) / 60) * PIXELS_PER_HOUR
  const height =
    ((endMinutes - startMinutes) / 60) * PIXELS_PER_HOUR

  const clampedTop = Math.max(0, top)
  const maxHeight =
    ((gridEndMinutes - gridStartMinutes) / 60) * PIXELS_PER_HOUR -
    clampedTop

  return {
    top: clampedTop + CALENDAR_BOOKING_VERTICAL_GAP,
    height: Math.max(
      0,
      Math.min(height, maxHeight) - CALENDAR_BOOKING_VERTICAL_GAP * 2
    ),
  }
}

function eventsOverlap(
  a: { start: number; end: number },
  b: { start: number; end: number }
) {
  return a.start < b.end && b.start < a.end
}

export function layoutDayBookings(bookings: TimedBooking[]) {
  const layouts = new Map<string, BookingLayout>()

  if (bookings.length === 0) {
    return layouts
  }

  type LayoutEntry = {
    id: string
    start: number
    end: number
    startTime: string
    endTime: string
    column: number
  }

  const sorted = [...bookings]
    .map((booking) => ({
      id: booking.id,
      start: timeToMinutes(booking.startTime),
      end: timeToMinutes(booking.endTime),
      startTime: booking.startTime,
      endTime: booking.endTime,
    }))
    .sort((a, b) => {
      if (a.start !== b.start) {
        return a.start - b.start
      }

      return b.end - a.end
    })

  const columnEnds: number[] = []
  const entries: LayoutEntry[] = sorted.map((booking) => {
    let column = 0

    while (
      columnEnds[column] !== undefined &&
      columnEnds[column] > booking.start
    ) {
      column += 1
    }

    columnEnds[column] = booking.end

    return {
      ...booking,
      column,
    }
  })

  const parents = entries.map((_, index) => index)

  const find = (index: number): number => {
    if (parents[index] !== index) {
      parents[index] = find(parents[index])
    }

    return parents[index]
  }

  const union = (left: number, right: number) => {
    parents[find(left)] = find(right)
  }

  for (let index = 0; index < entries.length; index += 1) {
    for (let other = index + 1; other < entries.length; other += 1) {
      if (eventsOverlap(entries[index], entries[other])) {
        union(index, other)
      }
    }
  }

  const groupColumnCount = new Map<number, number>()

  entries.forEach((entry, index) => {
    const root = find(index)
    const nextCount = Math.max(groupColumnCount.get(root) ?? 0, entry.column + 1)
    groupColumnCount.set(root, nextCount)
  })

  entries.forEach((entry, index) => {
    const { top, height } = getTopAndHeight(entry.startTime, entry.endTime)
    const columns = groupColumnCount.get(find(index)) ?? 1

    if (columns === 1) {
      layouts.set(entry.id, {
        top,
        height,
        left: `${CALENDAR_BOOKING_INSET}px`,
        width: `calc(100% - ${CALENDAR_BOOKING_INSET * 2}px)`,
        column: entry.column,
        columns,
      })
      return
    }

    const widthPercent = 100 / columns
    const leftPercent = (entry.column / columns) * 100

    layouts.set(entry.id, {
      top,
      height,
      left: `calc(${leftPercent}% + ${CALENDAR_BOOKING_GAP}px)`,
      width: `calc(${widthPercent}% - ${CALENDAR_BOOKING_GAP * 2}px)`,
      column: entry.column,
      columns,
    })
  })

  return layouts
}
