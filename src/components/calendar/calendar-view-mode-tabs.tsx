import { cn } from "@/lib/utils"
import {
  formatDayLabel,
  formatMonthLabel,
  formatWeekRange,
} from "@/lib/calendar"
import type { CalendarViewMode } from "@/types/calendar"

const viewTabs: { id: CalendarViewMode; label: string }[] = [
  { id: "day", label: "Day" },
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
]

type CalendarViewModeTabsProps = {
  value: CalendarViewMode
  onChange: (value: CalendarViewMode) => void
}

export function CalendarViewModeTabs({
  value,
  onChange,
}: CalendarViewModeTabsProps) {
  return (
    <div className="flex items-center gap-1 rounded-2xl border border-border p-1">
      {viewTabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={cn(
            "rounded-xl px-3 py-1.5 text-sm font-medium transition-colors",
            value === tab.id
              ? "bg-muted text-foreground"
              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

export function getCalendarPeriodLabel(
  viewMode: CalendarViewMode,
  focusedDate: Date,
  weekStart: Date
) {
  switch (viewMode) {
    case "day":
      return formatDayLabel(focusedDate)
    case "week":
      return formatWeekRange(weekStart)
    case "month":
      return formatMonthLabel(focusedDate)
  }
}
