import { Badge } from "@/components/ui/badge"
import { isAllDayVacation } from "@/lib/calendar-vacations"
import { formatTimeRange } from "@/lib/format"
import { useFormat } from "@/lib/hooks/use-format"
import { useTranslation } from "@/lib/i18n"
import type { InstructorVacation } from "@/types/classes"
import type { Instructor } from "@/types/people"
import { TreePalmIcon } from "lucide-react"

type VacationDetailsPanelProps = {
  vacation: InstructorVacation
  instructor?: Instructor
}

export function VacationDetailsPanel({
  vacation,
  instructor,
}: VacationDetailsPanelProps) {
  const { formatDateRange } = useFormat()
  const { t } = useTranslation()
  const accentColor = instructor?.defaultColor ?? "#d4d4d8"
  const instructorName = instructor
    ? `${instructor.firstName} ${instructor.lastName}`
    : t("booking.unknownInstructor")
  const allDay = isAllDayVacation(vacation.startTime, vacation.endTime)
  const timeLabel = allDay
    ? t("vacation.allDay")
    : formatTimeRange(vacation.startTime, vacation.endTime)
  const notes = vacation.notes.trim()

  return (
    <div className="max-h-[70vh] space-y-4 overflow-y-auto py-1">
      <div
        className="rounded-lg border border-l-[3px] bg-card p-4 shadow-sm"
        style={{ borderLeftColor: accentColor }}
      >
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-heading text-lg font-semibold tracking-tight">
              {instructorName}
            </h3>
            <Badge variant="secondary" className="gap-1">
              <TreePalmIcon className="size-3" />
              {t("vacation.title")}
            </Badge>
          </div>
          <p className="text-sm text-foreground/75">
            {formatDateRange(vacation.startDate, vacation.endDate)}
            <span className="mx-1.5 text-foreground/35">·</span>
            {timeLabel}
          </p>
        </div>
      </div>

      {notes ? (
        <div className="rounded-lg border border-border bg-muted/25 p-4">
          <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
            {notes}
          </p>
        </div>
      ) : null}
    </div>
  )
}
