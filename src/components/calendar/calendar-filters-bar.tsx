import { PersonAutocomplete } from "@/components/person-autocomplete"
import { Button } from "@/components/ui/button"
import {
  CALENDAR_FILTER_ALL,
  defaultCalendarFilters,
  hasActiveCalendarFilters,
  type CalendarBookingFilters,
} from "@/lib/calendar-bookings"
import type { Instructor, Student } from "@/types/people"
import { ListFilterIcon } from "lucide-react"

type CalendarFiltersBarProps = {
  instructors: Instructor[]
  students: Student[]
  value: CalendarBookingFilters
  onChange: (value: CalendarBookingFilters) => void
  showInstructorFilter?: boolean
}

export function CalendarFiltersBar({
  instructors,
  students,
  value,
  onChange,
  showInstructorFilter = true,
}: CalendarFiltersBarProps) {
  const hasActive = hasActiveCalendarFilters(value)

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/20 px-4 py-3 lg:flex-row lg:items-center">
      <div className="flex shrink-0 items-center gap-2 text-sm font-medium">
        <ListFilterIcon className="size-4 shrink-0 text-muted-foreground" />
        <span>Filter by</span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center">
        {showInstructorFilter ? (
          <PersonAutocomplete
            items={instructors}
            value={value.instructorId}
            onChange={(instructorId) =>
              onChange({ ...value, instructorId })
            }
            label="Instructor"
            inputId="calendar-filter-instructor"
            placeholder="Instructor"
            emptyMessage="No instructors found."
            layout="inline"
            allOption={{
              value: CALENDAR_FILTER_ALL,
              label: "All instructors",
            }}
          />
        ) : null}

        <PersonAutocomplete
          items={students}
          value={value.studentId}
          onChange={(studentId) => onChange({ ...value, studentId })}
          label="Student"
          inputId="calendar-filter-student"
          placeholder="Student"
          emptyMessage="No students found."
          layout="inline"
          allOption={{
            value: CALENDAR_FILTER_ALL,
            label: "All students",
          }}
        />
      </div>

      {hasActive ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="shrink-0 self-start lg:self-center"
          onClick={() => onChange(defaultCalendarFilters)}
        >
          Clear all
        </Button>
      ) : null}
    </div>
  )
}
