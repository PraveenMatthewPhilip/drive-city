import { type CSSProperties } from "react"

import {
  CALENDAR_CARD_NAME_TEXT_CLASS,
  formatCalendarTime,
  getTimeGridTemplateColumns,
} from "@/lib/calendar"
import type { ResolvedBooking } from "@/lib/calendar-bookings"
import { isAllDayVacation, layoutVacationSpans } from "@/lib/calendar-vacations"
import { cn } from "@/lib/utils"

type VacationBarProps = {
  dateKeys: string[]
  bookings: ResolvedBooking[]
  onVacationClick?: (entryId: string) => void
}

type VacationBarChipProps = {
  vacation: ResolvedBooking
  onClick?: () => void
  className?: string
  style?: CSSProperties
}

export function VacationBarChip({
  vacation,
  onClick,
  className,
  style,
}: VacationBarChipProps) {
  const chipStyle = {
    backgroundColor: "var(--card)",
    borderLeftColor: vacation.accentColor,
    backgroundImage:
      "repeating-linear-gradient(-45deg, transparent, transparent 6px, color-mix(in srgb, var(--foreground) 6%, transparent) 6px, color-mix(in srgb, var(--foreground) 6%, transparent) 7px)",
    ...style,
  }

  const label = isAllDayVacation(vacation.startTime, vacation.endTime)
    ? vacation.instructorName
    : `${vacation.instructorName} · ${formatCalendarTime(vacation.startTime, vacation.endTime)}`

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center rounded-md border border-l-[3px] px-2 py-1 text-left leading-tight shadow-sm",
        CALENDAR_CARD_NAME_TEXT_CLASS,
        onClick && "cursor-pointer hover:border-border/80 hover:shadow-md",
        className
      )}
      style={chipStyle}
      title={`Vacation · ${vacation.instructorName}`}
    >
      <span className="truncate font-medium">Vacation</span>
      <span className="mx-1 shrink-0 text-foreground/50">·</span>
      <span className="min-w-0 truncate text-foreground/80">{label}</span>
    </button>
  )
}

export function VacationBar({
  dateKeys,
  bookings,
  onVacationClick,
}: VacationBarProps) {
  const spans = layoutVacationSpans(bookings, dateKeys)

  if (spans.length === 0) {
    return null
  }

  const maxRow = Math.max(...spans.map((span) => span.row))
  const rowCount = maxRow + 1
  const gridTemplateColumns = getTimeGridTemplateColumns(dateKeys.length)

  return (
    <div
      className="grid border-b border-border bg-background"
      style={{ gridTemplateColumns }}
    >
      <div className="flex items-start justify-end border-r border-border px-2 py-2 text-[10px] font-medium text-muted-foreground">
        Off
      </div>
      <div
        className="grid gap-1 border-r border-border p-1.5"
        style={{
          gridColumn: `2 / span ${dateKeys.length}`,
          gridTemplateColumns: `repeat(${dateKeys.length}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${rowCount}, auto)`,
        }}
      >
        {spans.map(({ vacation, startColumn, endColumn, row }) => (
          <VacationBarChip
            key={vacation.id}
            vacation={vacation}
            style={{
              gridColumn: `${startColumn + 1} / ${endColumn + 2}`,
              gridRow: row + 1,
            }}
            onClick={
              onVacationClick ? () => onVacationClick(vacation.id) : undefined
            }
          />
        ))}
      </div>
    </div>
  )
}
