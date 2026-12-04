import { PersonAutocomplete } from "@/components/person-autocomplete"
import { Button } from "@/components/ui/button"
import {
  CALENDAR_FILTER_ALL,
  defaultCalendarFilters,
  hasActiveCalendarFilters,
  type CalendarBookingFilters,
} from "@/lib/calendar-bookings"
import { useTranslation } from "@/lib/i18n"
import type { Instructor, Student } from "@/types/people"
import type { VehicleType } from "@/types/classes"
import { ListFilterIcon, XIcon } from "lucide-react"

type CalendarFiltersBarProps = {
  instructors: Instructor[]
  students: Student[]
  vehicles?: { id: string; name: string; licensePlate: string; vehicleType: VehicleType }[]
  value: CalendarBookingFilters
  onChange: (value: CalendarBookingFilters) => void
  showInstructorFilter?: boolean
}

export function CalendarFiltersBar({
  instructors,
  students,
  vehicles = [],
  value,
  onChange,
  showInstructorFilter = true,
}: CalendarFiltersBarProps) {
  const { t } = useTranslation()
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
            label={t("calendar.instructor")}
            inputId="calendar-filter-instructor"
            placeholder={t("calendar.instructor")}
            emptyMessage=""
            layout="inline"
            inputClassName="pl-9"
            allOption={{
              value: CALENDAR_FILTER_ALL,
              label: t("calendar.allInstructors"),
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
          label={t("calendar.student")}
          inputId="calendar-filter-student"
          placeholder={t("calendar.student")}
          emptyMessage=""
          layout="inline"
          inputClassName="pl-9"
          allOption={{
            value: CALENDAR_FILTER_ALL,
            label: t("calendar.allStudents"),
          }}
        />
      </div>

      <div className="relative min-w-0 flex-1">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          <ListFilterIcon className="size-4" />
        </div>
        <PersonAutocomplete
          items={vehicles.map(v => ({ id: v.id, firstName: v.licensePlate, lastName: v.name }))}
          value={value.vehicleId}
          onChange={(vehicleId) => onChange({ ...value, vehicleId })}
          label={t("calendar.vehicle")}
          inputId="calendar-filter-vehicle"
          placeholder={t("calendar.vehicle")}
          emptyMessage=""
          layout="inline"
          inputClassName="pl-9"
          allOption={{
            value: CALENDAR_FILTER_ALL,
            label: t("calendar.allVehicles"),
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
          {t("calendar.clearAll")}
        </Button>
      ) : null}
    </div>
  )
}
