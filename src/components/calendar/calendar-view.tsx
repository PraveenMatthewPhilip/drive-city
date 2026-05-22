import { useMemo, useState } from "react"

import {
  BookingDialog,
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
import { VacationDialog, type VacationDraft } from "@/components/calendar/vacation-dialog"
import { WeekCalendar } from "@/components/calendar/week-calendar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
import type { BookedClass, InstructorVacation } from "@/types/classes"
import type { CalendarViewMode } from "@/types/calendar"
import type { Instructor, Student } from "@/types/people"
import { ChevronLeftIcon, ChevronRightIcon, FilterIcon, MoreVerticalIcon, PlusIcon, TreePalmIcon } from "lucide-react"

type CalendarViewProps = {
  bookedClasses: BookedClass[]
  instructorVacations?: InstructorVacation[]
  students: Student[]
  instructors: Instructor[]
  examLocations?: { id: string; name: string; address: string }[]
  scopedInstructorId?: string | null
  onAddBooking?: (booking: Omit<BookedClass, "id">) => void
  onAddVacation?: (vacation: Omit<InstructorVacation, "id">) => void
  onUpdateBooking: (booking: BookedClass) => void
  onUpdateVacation?: (vacation: InstructorVacation) => void
  onDeleteBooking: (bookingId: string) => void
  onDeleteVacation?: (vacationId: string) => void
  onSelectStudent?: (studentId: string) => void
}

function createDefaultDraft(date: Date, studentId?: string, instructorId?: string): BookingDraft {
  const dateKey = toDateKey(date)
  const startTime = "09:00"

  return {
    date: dateKey,
    startTime,
    endTime: addMinutesToTime(startTime, 90),
    studentId,
    instructorId,
  }
}

function createDefaultVacationDraft(date: Date): VacationDraft {
  const dateKey = toDateKey(date)

  return {
    startDate: dateKey,
    endDate: dateKey,
  }
}

type BookingDialogState =
  | { type: "closed" }
  | {
      type: "create"
      draft: BookingDraft
      duplicateFrom: BookedClass | null
    }
  | { type: "view"; booking: BookedClass }
  | { type: "edit"; booking: BookedClass }

type VacationDialogState =
  | { type: "closed" }
  | { type: "create"; draft: VacationDraft }
  | { type: "view"; vacation: InstructorVacation }
  | { type: "edit"; vacation: InstructorVacation }

export function CalendarView({
  bookedClasses,
  instructorVacations = [],
  students,
  instructors,
  examLocations = [],
  scopedInstructorId = null,
  onAddBooking,
  onAddVacation,
  onUpdateBooking,
  onUpdateVacation,
  onDeleteBooking,
  onDeleteVacation,
  onSelectStudent,
}: CalendarViewProps) {
  const canAddClass = Boolean(onAddBooking)
  const canEditBooking = Boolean(onUpdateBooking)
  const canManageVacations = Boolean(onAddVacation)
  const canEditVacation = Boolean(onUpdateVacation)

  const [viewMode, setViewMode] = useState<CalendarViewMode>(
    scopedInstructorId ? "day" : "week"
  )
  const [focusedDate, setFocusedDate] = useState(() => startOfDay(new Date()))
  const [bookingDialog, setBookingDialog] = useState<BookingDialogState>({
    type: "closed",
  })
  const [vacationDialog, setVacationDialog] = useState<VacationDialogState>({
    type: "closed",
  })
  const [calendarFilters, setCalendarFilters] =
    useState<CalendarBookingFilters>(defaultCalendarFilters)
  const [showFilters, setShowFilters] = useState(false)
  const [selectableMode, setSelectableMode] = useState(false)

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
      instructors
    )
    const vacationBookings = resolveVacations(filteredVacations, instructors)

    return [...classBookings, ...vacationBookings].sort((a, b) => {
      if (a.date !== b.date) {
        return a.date.localeCompare(b.date)
      }

      return a.startTime.localeCompare(b.startTime)
    })
  }, [filteredBookedClasses, filteredVacations, students, instructors])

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
    if (vacationDialog.type !== "view" && vacationDialog.type !== "edit") {
      return null
    }

    return (
      instructorVacations.find((item) => item.id === vacationDialog.vacation.id) ??
      vacationDialog.vacation
    )
  }, [vacationDialog, instructorVacations])

  const handleBookingDialogOpenChange = (open: boolean) => {
    if (!open) {
      setBookingDialog({ type: "closed" })

      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur()
      }
    }
  }

  const handleVacationDialogOpenChange = (open: boolean) => {
    if (!open) {
      setVacationDialog({ type: "closed" })

      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur()
      }
    }
  }

  const openCreateDialog = (draft: BookingDraft) => {
    if (!canAddClass) {
      return
    }

    setBookingDialog({
      type: "create",
      draft,
      duplicateFrom: null,
    })
  }

  const openCreateVacationDialog = (draft: VacationDraft) => {
    if (!canManageVacations) {
      return
    }

    setVacationDialog({
      type: "create",
      draft,
    })
  }

  const openViewDialog = (entryId: string) => {
    const entry = resolvedBookings.find((item) => item.id === entryId)

    if (entry?.kind === "vacation") {
      const vacationId = entry.vacationId ?? entry.id
      const vacation = instructorVacations.find((item) => item.id === vacationId)

      if (vacation) {
        setVacationDialog({
          type: "view",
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
      endTime: addMinutesToTime(startTime, 90),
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
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 min-h-[3.5rem]">
            <h1 className="font-heading text-2xl font-semibold tracking-tight">
              Calendar
            </h1>
            <p className="text-sm text-muted-foreground">
              {getCalendarPeriodLabel(viewMode, focusedDate, weekStart)}
            </p>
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
                  Today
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
                  variant="outline"
                  size="icon-sm"
                  onClick={() => setSelectableMode(!selectableMode)}
                  aria-label="Toggle selectable mode"
                  className={selectableMode ? "bg-muted" : ""}
                >
                  <PlusIcon />
                </Button>
              ) : null}
              {canAddClass ? (
                <Button
                  size="sm"
                  onClick={() => {
                    const studentId = calendarFilters.studentId !== CALENDAR_FILTER_ALL ? calendarFilters.studentId : undefined
                    const student = studentId ? students.find(s => s.id === studentId) : null
                    const instructorId = student?.defaultInstructorId || undefined
                    openCreateDialog(createDefaultDraft(focusedDate, studentId, instructorId))
                  }}
                >
                  <PlusIcon />
                  New class
                </Button>
              ) : null}
              {canManageVacations ? (
                <DropdownMenu>
                  <DropdownMenuTrigger render={<Button variant="outline" size="icon-sm"><MoreVerticalIcon /></Button>} />
                  <DropdownMenuContent align="end" className="w-full sm:w-auto">
                    <DropdownMenuItem onClick={() => openCreateVacationDialog(createDefaultVacationDraft(focusedDate))}>
                      <TreePalmIcon />
                      Add vacation
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : null}
            </div>
          </div>
        </div>

        {showFilters && (
          <CalendarFiltersBar
            instructors={instructors}
            students={students}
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
            selectableMode={selectableMode}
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
            selectableMode={selectableMode}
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
              : "create"
        }
        canEdit={canEditBooking}
        students={students}
        instructors={instructors}
        examLocations={examLocations}
        lockedInstructorId={scopedInstructorId}
        booking={activeDialogBooking}
        allBookings={bookedClasses}
        duplicateFrom={
          bookingDialog.type === "create" ? bookingDialog.duplicateFrom : null
        }
        initialDraft={
          bookingDialog.type === "create"
            ? bookingDialog.draft
            : createDefaultDraft(focusedDate)
        }
        onEnterEdit={
          canEditBooking
            ? () => {
                if (bookingDialog.type === "view" && activeDialogBooking) {
                  setBookingDialog({
                    type: "edit",
                    booking: activeDialogBooking,
                  })
                }
              }
            : undefined
        }
        onCancelEdit={
          bookingDialog.type === "edit"
            ? () => {
                if (bookingDialog.type === "edit" && activeDialogBooking) {
                  setBookingDialog({
                    type: "view",
                    booking: activeDialogBooking,
                  })
                }
              }
            : undefined
        }
        onSelectStudent={onSelectStudent}
        onCreate={onAddBooking ?? (() => undefined)}
        onUpdate={onUpdateBooking}
        onDelete={onDeleteBooking}
      />

      <VacationDialog
        key={
          vacationDialog.type === "view"
            ? `view-${vacationDialog.vacation.id}`
            : vacationDialog.type === "edit"
              ? `edit-${vacationDialog.vacation.id}`
            : vacationDialog.type === "create"
              ? "create"
              : "closed"
        }
        open={vacationDialog.type !== "closed"}
        onOpenChange={handleVacationDialogOpenChange}
        mode={
          vacationDialog.type === "view"
            ? "view"
            : vacationDialog.type === "edit"
              ? "edit"
              : "create"
        }
        canEdit={canEditVacation}
        instructors={instructors}
        lockedInstructorId={scopedInstructorId}
        vacation={activeDialogVacation}
        initialDraft={
          vacationDialog.type === "create"
            ? vacationDialog.draft
            : createDefaultVacationDraft(focusedDate)
        }
        onEnterEdit={
          canEditVacation
            ? () => {
                if (vacationDialog.type === "view" && activeDialogVacation) {
                  setVacationDialog({
                    type: "edit",
                    vacation: activeDialogVacation,
                  })
                }
              }
            : undefined
        }
        onCancelEdit={
          vacationDialog.type === "edit"
            ? () => {
                if (vacationDialog.type === "edit" && activeDialogVacation) {
                  setVacationDialog({
                    type: "view",
                    vacation: activeDialogVacation,
                  })
                }
              }
            : undefined
        }
        onCreate={onAddVacation ?? (() => undefined)}
        onUpdate={onUpdateVacation ?? (() => undefined)}
        onDelete={onDeleteVacation ?? (() => undefined)}
      />
    </>
  )
}
