import { cn } from "@/lib/utils"
import {
  formatDayLabel,
  formatMonthLabel,
  formatWeekRange,
} from "@/lib/calendar"
import { useTranslation } from "@/lib/i18n"
import type { CalendarViewMode } from "@/types/calendar"

const viewTabIds: CalendarViewMode[] = ["day", "week", "month"]

type CalendarViewModeTabsProps = {
  value: CalendarViewMode
  onChange: (value: CalendarViewMode) => void
}

export function CalendarViewModeTabs({
  value,
  onChange,
}: CalendarViewModeTabsProps) {
  const { t } = useTranslation()

  const tabLabels: Record<CalendarViewMode, string> = {
    day: t("calendar.day"),
    week: t("calendar.week"),
    month: t("calendar.month"),
  }

  return (
    <div className="flex items-center gap-1 rounded-2xl border border-border p-0.5">
      {viewTabIds.map((id) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          className={cn(
            "h-7 rounded-xl px-3 text-sm font-medium transition-colors",
            value === id
              ? "bg-muted text-foreground"
              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
          )}
        >
          {tabLabels[id]}
        </button>
      ))}
    </div>
  )
}

export function getCalendarPeriodLabel(
  viewMode: CalendarViewMode,
  focusedDate: Date,
  weekStart: Date,
  locale = "de-DE"
) {
  switch (viewMode) {
    case "day":
      return formatDayLabel(focusedDate, locale)
    case "week":
      return formatWeekRange(weekStart, locale)
    case "month":
      return formatMonthLabel(focusedDate, locale)
  }
}
