import { useMemo, useState } from "react"
import { de as deLocale, enUS } from "date-fns/locale"

import {
  BookingDialog,
  DEFAULT_CLASS_DURATION,
  type BookingDraft,
} from "@/components/calendar/booking-dialog"
import { CalendarFiltersBar } from "@/components/calendar/calendar-filters-bar"
import { DayCalendar } from "@/components/calendar/day-calendar"
import { InstructorHoursBar } from "@/components/calendar/instructor-hours-bar"
import {
  CalendarViewModeTabs,
  getCalendarPeriodLabel,
} from "@/components/calendar/calendar-view-mode-tabs"
import { MonthCalendar } from "@/components/calendar/month-calendar"
import { WeekCalendar } from "@/components/calendar/week-calendar"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  CALENDAR_FILTER_ALL,
  defaultCalendarFilters,
  filterBookedClasses,
  resolveBookings,
  type CalendarBookingFilters,
} from "@/lib/calendar-bookings"
import {
  filterVacations,
  resolveVacations,
} from "@/lib/calendar-vacations"
import {
  getDateKeysForCalendarView,
  getInstructorHoursForPeriod,
} from "@/lib/instructor-hours"
import {
  addDays,
  addMinutesToTime,
  addMonths,
  startOfDay,
  startOfMonth,
  startOfWeek,
  toDateKey,
} from "@/lib/calendar"
import type { BookedClass, InstructorVacation, VehicleType } from "@/types/classes"
import type { CalendarViewMode } from "@/types/calendar"
import { useTranslation, useLocale } from "@/lib/i18n"
import type { Instructor, Student } from "@/types/people"
import { ChevronLeftIcon, ChevronRightIcon, FilterIcon, PlusIcon } from "lucide-react"

type CalendarViewProps = {
  bookedClasses: BookedClass[]
  instructorVacations?: InstructorVacation[]
  students: Student[]
  instructors: Instructor[]
  examLocations?: { id: string; name: string; address: string }[]
  vehicles?: { id: string; name: string; licensePlate: string; vehicleType: VehicleType }[]
  licenseTypes?: { id: string; label: string }[]
  scopedInstructorId?: string | null
  onAddBooking?: (booking: Omit<BookedClass, "id">) => void
  onAddVacation?: (vacation: Omit<InstructorVacation, "id">) => void
  onUpdateBooking: (booking: BookedClass) => void
  onUpdateVacation?: (vacation: InstructorVacation) => void
  onDeleteBooking: (bookingId: string) => void
  onDeleteVacation?: (vacationId: string) => void
  onSelectStudent?: (studentId: string) => void
}

function getNextQuarterHourTime(): string {
  const now = new Date()
  const minutes = now.getHours() * 60 + now.getMinutes()
  const rounded = Math.ceil(minutes / 15) * 15
  const h = Math.floor(rounded / 60)
  const m = rounded % 60
  if (h >= 24) return "00:00"
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`
}

function createDefaultDraft(date: Date, studentId?: string, instructorId?: string): BookingDraft {
  const dateKey = toDateKey(date)
  const startTime = getNextQuarterHourTime()

  return {
    date: dateKey,
    startTime,
    endTime: addMinutesToTime(startTime, DEFAULT_CLASS_DURATION),
    studentId,
    instructorId,
  }
}

type BookingDialogState =
  | { type: "closed" }
  | {
      type: "create"
      draft: BookingDraft
      duplicateFrom: BookedClass | null
      origin: "toolbar" | "calendar"
    }
  | { type: "view"; booking: BookedClass }
  | { type: "edit"; booking: BookedClass }
  | { type: "view-vacation"; vacation: InstructorVacation }
  | { type: "edit-vacation"; vacation: InstructorVacation }

export function CalendarView({
  bookedClasses,
  instructorVacations = [],
  students,
  instructors,
  examLocations = [],
  vehicles = [],
  licenseTypes = [],
  scopedInstructorId = null,
  onAddBooking,
  onAddVacation,
  onUpdateBooking,
  onUpdateVacation,
  onDeleteBooking,
  onDeleteVacation,
  onSelectStudent,
}: CalendarViewProps) {
  const { t } = useTranslation()
  const locale = useLocale()
  const intlLocale = locale === "de" ? "de-DE" : "en-US"
  const canAddClass = Boolean(onAddBooking)
  const canEditBooking = Boolean(onUpdateBooking)
  const canEditVacation = Boolean(onUpdateVacation)

  const [viewMode, setViewMode] = useState<CalendarViewMode>(
    scopedInstructorId ? "day" : "week"
  )
  const [focusedDate, setFocusedDate] = useState(() => startOfDay(new Date()))
  const [bookingDialog, setBookingDialog] = useState<BookingDialogState>({
    type: "closed",
  })
  const [calendarFilters, setCalendarFilters] =
    useState<CalendarBookingFilters>(defaultCalendarFilters)
  const [showFilters, setShowFilters] = useState(false)
  const [datePickerOpen, setDatePickerOpen] = useState(false)

  const weekStart = useMemo(
    () => startOfWeek(focusedDate),
    [focusedDate]
  )
  const monthDate = useMemo(
    () => startOfMonth(focusedDate),
    [focusedDate]
  )

  const filteredBookedClasses = useMemo(
    () => filterBookedClasses(bookedClasses, calendarFilters),
    [bookedClasses, calendarFilters]
  )

  const filteredVacations = useMemo(
    () => filterVacations(instructorVacations, calendarFilters),
    [instructorVacations, calendarFilters]
  )

  const resolvedBookings = useMemo(() => {
    const classBookings = resolveBookings(
      filteredBookedClasses,
      students,
      instructors,
      vehicles
    )
    const vacationBookings = resolveVacations(filteredVacations, instructors)

    return [...classBookings, ...vacationBookings].sort((a, b) => {
      if (a.date !== b.date) {
        return a.date.localeCompare(b.date)
      }

      return a.startTime.localeCompare(b.startTime)
    })
  }, [filteredBookedClasses, filteredVacations, students, instructors, vehicles])

  const instructorHours = useMemo(() => {
    const dateKeys = getDateKeysForCalendarView(viewMode, focusedDate, weekStart)

    return getInstructorHoursForPeriod(
      filteredBookedClasses,
      instructors,
      dateKeys
    )
  }, [filteredBookedClasses, instructors, viewMode, focusedDate, weekStart])

  const activeDialogBooking = useMemo(() => {
    if (bookingDialog.type !== "view" && bookingDialog.type !== "edit") {
      return null
    }

    return (
      bookedClasses.find((item) => item.id === bookingDialog.booking.id) ??
      bookingDialog.booking
    )
  }, [bookingDialog, bookedClasses])

  const activeDialogVacation = useMemo(() => {
    if (
      bookingDialog.type !== "view-vacation" &&
      bookingDialog.type !== "edit-vacation"
    ) {
      return null
    }

    return (
      instructorVacations.find(
        (item) => item.id === bookingDialog.vacation.id
      ) ?? bookingDialog.vacation
    )
  }, [bookingDialog, instructorVacations])

  const handleBookingDialogOpenChange = (open: boolean) => {
    if (!open) {
      setBookingDialog({ type: "closed" })

      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur()
      }
    }
  }

  const openCreateDialog = (
    draft: BookingDraft,
    origin: "toolbar" | "calendar" = "calendar"
  ) => {
    if (!canAddClass) {
      return
    }

    setBookingDialog({
      type: "create",
      draft,
      duplicateFrom: null,
      origin,
    })
  }

  const openViewDialog = (entryId: string) => {
    const entry = resolvedBookings.find((item) => item.id === entryId)

    if (entry?.kind === "vacation") {
      const vacationId = entry.vacationId ?? entry.id
      const vacation = instructorVacations.find((item) => item.id === vacationId)

      if (vacation) {
        setBookingDialog({
          type: "view-vacation",
          vacation,
        })
      }

      return
    }

    const booking = bookedClasses.find((item) => item.id === entryId)

    if (!booking) {
      return
    }

    setBookingDialog({
      type: "view",
      booking,
    })
  }

  const openDuplicateDialog = (entryId: string) => {
    if (!canAddClass) {
      return
    }

    const entry = resolvedBookings.find((item) => item.id === entryId)

    if (entry?.kind === "vacation") {
      return
    }

    const booking = bookedClasses.find((item) => item.id === entryId)

    if (!booking) {
      return
    }

    setBookingDialog({
      type: "create",
      draft: { date: "", startTime: "", endTime: "" },
      duplicateFrom: booking,
      origin: "calendar",
    })
  }

  const goToToday = () => {
    setFocusedDate(startOfDay(new Date()))
  }

  const goPrevious = () => {
    setFocusedDate((current) => {
      if (viewMode === "day") {
        return addDays(current, -1)
      }

      if (viewMode === "week") {
        return addDays(current, -7)
      }

      return startOfMonth(addMonths(current, -1))
    })
  }

  const goNext = () => {
    setFocusedDate((current) => {
      if (viewMode === "day") {
        return addDays(current, 1)
      }

      if (viewMode === "week") {
        return addDays(current, 7)
      }

      return startOfMonth(addMonths(current, 1))
    })
  }

  const handleSelectDay = (date: Date) => {
    setFocusedDate(startOfDay(date))
    setViewMode("day")
  }

  const handleSlotClick = (dateKey: string, startTime: string) => {
    const studentId = calendarFilters.studentId !== CALENDAR_FILTER_ALL ? calendarFilters.studentId : undefined
    const student = studentId ? students.find(s => s.id === studentId) : null
    const instructorId = student?.defaultInstructorId || undefined
    openCreateDialog({
      date: dateKey,
      startTime,
      endTime: addMinutesToTime(startTime, DEFAULT_CLASS_DURATION),
      studentId,
      instructorId,
    })
  }

  const handleSelectSlot = (dateKey: string, startTime: string, endTime: string) => {
    const studentId = calendarFilters.studentId !== CALENDAR_FILTER_ALL ? calendarFilters.studentId : undefined
    const student = studentId ? students.find(s => s.id === studentId) : null
    const instructorId = student?.defaultInstructorId || undefined
    openCreateDialog({
      date: dateKey,
      startTime,
      endTime,
      studentId,
      instructorId,
    })
  }

  const previousLabel =
    viewMode === "day"
      ? "Previous day"
      : viewMode === "week"
        ? "Previous week"
        : "Previous month"

  const nextLabel =
    viewMode === "day"
      ? "Next day"
      : viewMode === "week"
        ? "Next week"
        : "Next month"

  return (
    <>
      <div className="space-y-6">
        <div className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-4 bg-background pt-2 pb-6">
          <div className="space-y-1 min-h-[3.5rem]">
            <h1 className="font-heading text-2xl font-semibold tracking-tight">
              {t("calendar.title")}
            </h1>
            <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
              <PopoverTrigger
                render={
                  <button
                    type="button"
                    className="cursor-pointer text-sm text-muted-foreground underline-offset-4 hover:underline"
                  />
                }
              >
                {getCalendarPeriodLabel(viewMode, focusedDate, weekStart, intlLocale)}
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={focusedDate}
                  defaultMonth={focusedDate}
                  locale={locale === "de" ? deLocale : enUS}
                  onSelect={(date) => {
                    if (!date) {
                      return
                    }

                    setFocusedDate(startOfDay(date))
                    setDatePickerOpen(false)
                  }}
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <CalendarViewModeTabs value={viewMode} onChange={setViewMode} />
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="icon-sm"
                  onClick={goPrevious}
                  aria-label={previousLabel}
                >
                  <ChevronLeftIcon />
                </Button>
                <Button variant="outline" size="sm" onClick={goToToday}>
                  {t("calendar.today")}
                </Button>
                <Button
                  variant="outline"
                  size="icon-sm"
                  onClick={goNext}
                  aria-label={nextLabel}
                >
                  <ChevronRightIcon />
                </Button>
              </div>
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() => setShowFilters(!showFilters)}
                aria-label="Toggle filters"
                className={showFilters ? "bg-muted" : ""}
              >
                <FilterIcon />
              </Button>
              {canAddClass ? (
                <Button
                  size="sm"
                  onClick={() => {
                    const studentId = calendarFilters.studentId !== CALENDAR_FILTER_ALL ? calendarFilters.studentId : undefined
                    const student = studentId ? students.find(s => s.id === studentId) : null
                    const instructorId = student?.defaultInstructorId || undefined
                    openCreateDialog(
                      createDefaultDraft(focusedDate, studentId, instructorId),
                      "toolbar"
                    )
                  }}
                >
                  <PlusIcon />
                  {t("calendar.newClass")}
                </Button>
              ) : null}
            </div>
          </div>
        </div>

        {showFilters && (
          <CalendarFiltersBar
            instructors={instructors}
            students={students}
            vehicles={vehicles}
            value={calendarFilters}
            onChange={setCalendarFilters}
            showInstructorFilter={!scopedInstructorId}
          />
        )}

        {viewMode === "day" ? (
          <DayCalendar
            date={focusedDate}
            bookings={resolvedBookings}
            onSlotClick={canAddClass ? handleSlotClick : undefined}
            onBookingClick={openViewDialog}
            onBookingDuplicate={canAddClass ? openDuplicateDialog : undefined}
            selectableMode={canAddClass}
            onSelectSlot={canAddClass ? handleSelectSlot : undefined}
          />
        ) : null}

        {viewMode === "week" ? (
          <WeekCalendar
            weekStart={weekStart}
            bookings={resolvedBookings}
            onSlotClick={canAddClass ? handleSlotClick : undefined}
            onBookingClick={openViewDialog}
            onBookingDuplicate={canAddClass ? openDuplicateDialog : undefined}
            selectableMode={canAddClass}
            onSelectSlot={canAddClass ? handleSelectSlot : undefined}
          />
        ) : null}

        {viewMode === "month" ? (
          <MonthCalendar
            monthDate={monthDate}
            bookings={resolvedBookings}
            onSelectDay={handleSelectDay}
            onBookingClick={openViewDialog}
            onBookingDuplicate={canAddClass ? openDuplicateDialog : undefined}
            onSlotClick={canAddClass ? handleSlotClick : undefined}
          />
        ) : null}

        <InstructorHoursBar summaries={instructorHours} />
      </div>

      <BookingDialog
        key={
          bookingDialog.type === "view"
            ? `view-${bookingDialog.booking.id}`
            : bookingDialog.type === "edit"
              ? `edit-${bookingDialog.booking.id}`
            : bookingDialog.type === "view-vacation"
              ? `view-vacation-${bookingDialog.vacation.id}`
            : bookingDialog.type === "edit-vacation"
              ? `edit-vacation-${bookingDialog.vacation.id}`
            : bookingDialog.type === "create"
              ? bookingDialog.duplicateFrom
                ? `duplicate-${bookingDialog.duplicateFrom.id}`
                : "create"
              : "closed"
        }
        open={bookingDialog.type !== "closed"}
        onOpenChange={handleBookingDialogOpenChange}
        mode={
          bookingDialog.type === "view"
            ? "view"
            : bookingDialog.type === "edit"
              ? "edit"
            : bookingDialog.type === "view-vacation"
              ? "view"
            : bookingDialog.type === "edit-vacation"
              ? "edit"
              : "create"
        }
        canEdit={canEditBooking || canEditVacation}
        students={students}
        instructors={instructors}
        examLocations={examLocations}
        vehicles={vehicles}
        licenseTypes={licenseTypes}
        lockedInstructorId={scopedInstructorId}
        booking={activeDialogBooking}
        vacation={activeDialogVacation}
        allBookings={bookedClasses}
        duplicateFrom={
          bookingDialog.type === "create" ? bookingDialog.duplicateFrom : null
        }
        creationOrigin={
          bookingDialog.type === "create" ? bookingDialog.origin : null
        }
        initialDraft={
          bookingDialog.type === "create"
            ? bookingDialog.draft
            : createDefaultDraft(focusedDate)
        }
        onEnterEdit={
          canEditBooking || canEditVacation
            ? () => {
                if (bookingDialog.type === "view" && activeDialogBooking) {
                  setBookingDialog({
                    type: "edit",
                    booking: activeDialogBooking,
                  })
                }
                if (bookingDialog.type === "view-vacation" && activeDialogVacation) {
                  setBookingDialog({
                    type: "edit-vacation",
                    vacation: activeDialogVacation,
                  })
                }
              }
            : undefined
        }
        onCancelEdit={
          bookingDialog.type === "edit" || bookingDialog.type === "edit-vacation"
            ? () => {
                if (bookingDialog.type === "edit" && activeDialogBooking) {
                  setBookingDialog({
                    type: "view",
                    booking: activeDialogBooking,
                  })
                }
                if (bookingDialog.type === "edit-vacation" && activeDialogVacation) {
                  setBookingDialog({
                    type: "view-vacation",
                    vacation: activeDialogVacation,
                  })
                }
              }
            : undefined
        }
        onSelectStudent={onSelectStudent}
        onCreate={onAddBooking ?? (() => undefined)}
        onUpdate={onUpdateBooking}
        onDelete={onDeleteBooking}
        onCreateVacation={onAddVacation}
        onUpdateVacation={onUpdateVacation}
        onDeleteVacation={onDeleteVacation}
      />
    </>
  )
}
