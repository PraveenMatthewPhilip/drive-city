import { formatCalendarTime, getTimeGridTemplateColumns } from "@/lib/calendar"
import type { ResolvedBooking } from "@/lib/calendar-bookings"
import { getVacationsForDate } from "@/lib/calendar-bookings"
import { isAllDayVacation } from "@/lib/calendar-vacations"
import { cn } from "@/lib/utils"

type VacationBarProps = {
  dateKeys: string[]
  bookings: ResolvedBooking[]
  onVacationClick?: (entryId: string) => void
}

type VacationBarChipProps = {
  vacation: ResolvedBooking
  onClick?: () => void
}

function VacationBarChip({ vacation, onClick }: VacationBarChipProps) {
  const chipStyle = {
    backgroundColor: vacation.backgroundColor,
    borderColor: vacation.accentColor,
    backgroundImage:
      "repeating-linear-gradient(-45deg, transparent, transparent 6px, color-mix(in srgb, var(--foreground) 6%, transparent) 6px, color-mix(in srgb, var(--foreground) 6%, transparent) 7px)",
  }

  const label = isAllDayVacation(vacation.startTime, vacation.endTime)
    ? vacation.instructorName
    : `${vacation.instructorName} · ${formatCalendarTime(vacation.startTime, vacation.endTime)}`

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center rounded-md border px-2 py-1 text-left text-[11px] leading-tight",
        onClick && "cursor-pointer hover:shadow-md"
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
  const vacationsByDate = dateKeys.map((dateKey) =>
    getVacationsForDate(bookings, dateKey)
  )
  const hasVacations = vacationsByDate.some((items) => items.length > 0)

  if (!hasVacations) {
    return null
  }

  const gridTemplateColumns = getTimeGridTemplateColumns(dateKeys.length)

  return (
    <div
      className="grid border-b border-border bg-background"
      style={{ gridTemplateColumns }}
    >
      <div className="flex items-start justify-end border-r border-border px-2 py-2 text-[10px] font-medium text-muted-foreground">
        Off
      </div>
      {dateKeys.map((dateKey, dayIndex) => {
        const vacations = vacationsByDate[dayIndex]

        return (
          <div
            key={dateKey}
            className={cn(
              "flex flex-col gap-1 border-r border-border p-1.5",
              dayIndex === dateKeys.length - 1 && "border-r-0"
            )}
          >
            {vacations.map((vacation) => (
              <VacationBarChip
                key={vacation.id}
                vacation={vacation}
                onClick={
                  onVacationClick
                    ? () => onVacationClick(vacation.id)
                    : undefined
                }
              />
            ))}
          </div>
        )
      })}
    </div>
  )
}
