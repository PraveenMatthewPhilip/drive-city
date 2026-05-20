import {
  formatDurationHours,
  type InstructorHoursSummary,
} from "@/lib/instructor-hours"

type InstructorHoursBarProps = {
  summaries: InstructorHoursSummary[]
}

export function InstructorHoursBar({ summaries }: InstructorHoursBarProps) {
  return (
    <div className="rounded-2xl border border-border bg-muted/20 px-4 py-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-medium">Instructor hours</p>

        {summaries.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No classes in this period
          </p>
        ) : (
          <div className="flex flex-wrap gap-2 sm:justify-end">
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
        )}
      </div>
    </div>
  )
}
