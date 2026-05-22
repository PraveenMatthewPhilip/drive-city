import {
  formatDurationHours,
  type InstructorHoursSummary,
} from "@/lib/instructor-hours"

type InstructorHoursBarProps = {
  summaries: InstructorHoursSummary[]
}

export function InstructorHoursBar({ summaries }: InstructorHoursBarProps) {
  if (summaries.length === 0) {
    return null
  }

  return (
    <div className="flex flex-wrap gap-2">
      {summaries.map((summary) => (
        <div
          key={summary.instructorId}
          className="inline-flex items-center gap-2 rounded-xl bg-background px-3 py-2 text-sm ring-1 ring-border"
        >
          <span
            className="size-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: summary.color }}
            aria-hidden
          />
          <span className="font-medium">{summary.name}</span>
          <span className="font-semibold tabular-nums text-muted-foreground">
            {formatDurationHours(summary.totalMinutes)}
          </span>
        </div>
      ))}
    </div>
  )
}
