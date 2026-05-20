import { Badge } from "@/components/ui/badge"
import {
  instructorBackgroundColor,
  instructorBorderColor,
} from "@/lib/calendar"
import { isAllDayVacation } from "@/lib/calendar-vacations"
import { formatDateRange, formatTimeRange } from "@/lib/format"
import type { InstructorVacation } from "@/types/classes"
import type { Instructor } from "@/types/people"
import { StickyNoteIcon, TreePalmIcon } from "lucide-react"

type VacationDetailsPanelProps = {
  vacation: InstructorVacation
  instructor?: Instructor
}

const vacationStripeBackground =
  "repeating-linear-gradient(-45deg, transparent, transparent 6px, color-mix(in srgb, var(--foreground) 6%, transparent) 6px, color-mix(in srgb, var(--foreground) 6%, transparent) 7px)"

export function VacationDetailsPanel({
  vacation,
  instructor,
}: VacationDetailsPanelProps) {
  const accentColor = instructor?.defaultColor ?? "#d4d4d8"
  const instructorName = instructor
    ? `${instructor.firstName} ${instructor.lastName}`
    : "Unknown instructor"
  const allDay = isAllDayVacation(vacation.startTime, vacation.endTime)
  const timeLabel = allDay
    ? "All day"
    : formatTimeRange(vacation.startTime, vacation.endTime)
  const notes = vacation.notes.trim()

  return (
    <div className="max-h-[70vh] space-y-4 overflow-y-auto py-1">
      <div
        className="rounded-2xl border p-4 shadow-sm"
        style={{
          backgroundColor: instructorBackgroundColor(accentColor),
          borderColor: instructorBorderColor(accentColor),
          backgroundImage: vacationStripeBackground,
        }}
      >
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-heading text-lg font-semibold tracking-tight">
              {instructorName}
            </h3>
            <Badge variant="secondary" className="gap-1">
              <TreePalmIcon className="size-3" />
              Vacation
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
        <div className="rounded-2xl border border-border bg-muted/25 p-4">
          <div className="mb-2 flex items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            <StickyNoteIcon className="size-3.5" />
            Notes
          </div>
          <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
            {notes}
          </p>
        </div>
      ) : null}
    </div>
  )
}
