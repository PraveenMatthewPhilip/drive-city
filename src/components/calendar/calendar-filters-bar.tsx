import { PersonAutocomplete } from "@/components/person-autocomplete"
import { Button } from "@/components/ui/button"
import {
  CALENDAR_FILTER_ALL,
  defaultCalendarFilters,
  hasActiveCalendarFilters,
  type CalendarBookingFilters,
} from "@/lib/calendar-bookings"
import type { Instructor, Student } from "@/types/people"
import { ListFilterIcon, XIcon } from "lucide-react"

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
    <div className="flex flex-wrap items-center gap-3">
      {showInstructorFilter ? (
        <div className="relative min-w-0 flex-1">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            <ListFilterIcon className="size-4" />
          </div>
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
            inputClassName="pl-9"
            allOption={{
              value: CALENDAR_FILTER_ALL,
              label: "All instructors",
            }}
          />
        </div>
      ) : null}

      <div className="relative min-w-0 flex-1">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          <ListFilterIcon className="size-4" />
        </div>
        <PersonAutocomplete
          items={students}
          value={value.studentId}
          onChange={(studentId) => onChange({ ...value, studentId })}
          label="Student"
          inputId="calendar-filter-student"
          placeholder="Student"
          emptyMessage="No students found."
          layout="inline"
          inputClassName="pl-9"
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
          onClick={() => onChange(defaultCalendarFilters)}
        >
          <XIcon className="size-4" />
          Clear all
        </Button>
      ) : null}
    </div>
  )
}
