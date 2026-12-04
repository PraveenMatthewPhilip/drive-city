import { useEffect, useMemo, useState } from "react"

import { BookingDetailsPanel } from "@/components/calendar/booking-details-panel"
import { BookingTypeTabs, type BookingTypeTab } from "@/components/calendar/booking-type-tabs"
import { VacationDetailsPanel } from "@/components/calendar/vacation-details-panel"
import { VacationForm } from "@/components/calendar/vacation-form"
import { StudentAutocomplete } from "@/components/students/student-autocomplete"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { addMinutesToTime, timeToMinutes } from "@/lib/calendar"
import { api, type InstructorAvailability } from "@/lib/api"
import { createDuplicateBookingForm } from "@/lib/duplicate-booking"
import { calculateProgress } from "@/lib/license-requirements"
import { useFormat } from "@/lib/hooks/use-format"
import { useTranslation } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type {
  BookedClass,
  ClassStatus,
  InstructorVacation,
  LessonClassType,
  VehicleType,
} from "@/types/classes"
import type { Instructor, LicenseTypeOption, Student } from "@/types/people"
import { ActionIcon, classActionStyles } from "@/components/class-status-badge"
import { CheckIcon, ChevronDownIcon, EuroIcon, PencilIcon, Trash2Icon } from "lucide-react"

function CollapsibleSection({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="grid gap-2">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
      >
        <ChevronDownIcon className={cn("size-3 transition-transform", open && "rotate-180")} />
        {title}
      </button>
      {open && <div className="grid gap-3">{children}</div>}
    </div>
  )
}

const POPULAR_BOOKING_COLORS = [
  "#ef4444",
  "#f59e0b",
  "#ec4899",
  "#06b6d4",
  "#3b82f6",
  "#a855f7",
] as const

export const CLASS_DURATION_OPTIONS = [80, 160] as const
export const DEFAULT_CLASS_DURATION = 80

export type BookingDraft = {
  date: string
  startTime: string
  endTime: string
  studentId?: string
  instructorId?: string
}

type BookingDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: "create" | "view" | "edit"
  canEdit?: boolean
  students: Student[]
  instructors: Instructor[]
  examLocations?: { id: string; name: string; address: string }[]
  vehicles?: { id: string; name: string; licensePlate: string; vehicleType: VehicleType }[]
  licenseTypes?: LicenseTypeOption[]
  lockedInstructorId?: string | null
  booking?: BookedClass | null
  duplicateFrom?: BookedClass | null
  creationOrigin?: "toolbar" | "calendar" | null
  initialDraft?: BookingDraft
  allBookings?: BookedClass[]
  vacation?: InstructorVacation | null
  onEnterEdit?: () => void
  onCancelEdit?: () => void
  onSelectStudent?: (studentId: string) => void
  onCreate: (booking: Omit<BookedClass, "id">) => void
  onUpdate: (booking: BookedClass) => void
  onDelete: (bookingId: string) => void
  onCreateVacation?: (vacation: Omit<InstructorVacation, "id">) => void
  onUpdateVacation?: (vacation: InstructorVacation) => void
  onDeleteVacation?: (vacationId: string) => void
}

type BookingForm = {
  studentId: string
  instructorId: string
  date: string
  startTime: string
  endTime: string
  vehicleType: VehicleType
  vehicleId?: string
  classType: LessonClassType
  className: string
  examLocationId?: string
  notes: string
  examNotes: string
  status: ClassStatus
  paid: boolean
  color: string
  colorSource: "preset" | "custom"
}

function getClassDuration(startTime: string, endTime: string) {
  const duration = timeToMinutes(endTime) - timeToMinutes(startTime)

  return duration > 0 ? duration : DEFAULT_CLASS_DURATION
}

function createEmptyForm(
  initialDraft: BookingDraft,
  instructorId = "",
  defaultColor = "#d4d4d8"
): BookingForm {
  return {
    studentId: initialDraft.studentId || "",
    instructorId: initialDraft.instructorId || instructorId,
    date: initialDraft.date,
    startTime: initialDraft.startTime,
    endTime: initialDraft.endTime,
    vehicleType: "automatic",
    vehicleId: undefined,
    classType: "fahruebungsstunde",
    className: "",
    notes: "",
    examNotes: "",
    status: "scheduled",
    paid: false,
    color: defaultColor,
    colorSource: "preset",
  }
}

function formFromBooking(booking: BookedClass): BookingForm {
  const isLegacyTheory =
    booking.classType === "custom" && booking.notes.trim() === "Theorie"
  const classType = isLegacyTheory ? "theory" : booking.classType

  return {
    studentId: booking.studentId,
    instructorId: booking.instructorId,
    date: booking.date,
    startTime: booking.startTime,
    endTime: booking.endTime,
    vehicleType: booking.vehicleType,
    vehicleId: booking.vehicleId,
    classType,
    className: booking.className || "",
    notes: booking.notes,
    examNotes: "",
    status: booking.status,
    paid: booking.paid,
    color: booking.color,
    colorSource: "preset",
  }
}

function createInitialBookingForm({
  mode,
  booking,
  duplicateFrom,
  initialDraft,
  lockedInstructorId,
  instructors,
}: {
  mode: "create" | "view" | "edit"
  booking?: BookedClass | null
  duplicateFrom?: BookedClass | null
  initialDraft?: BookingDraft
  lockedInstructorId?: string | null
  instructors: Instructor[]
}) {
  if ((mode === "view" || mode === "edit") && booking) {
    return formFromBooking(booking)
  }

  if (duplicateFrom) {
    const duplicateForm = createDuplicateBookingForm(duplicateFrom)

    return lockedInstructorId
      ? { ...duplicateForm, instructorId: lockedInstructorId, paid: false }
      : { ...duplicateForm, paid: false }
  }

  const instructorId = lockedInstructorId ?? ""
  const instructor = instructors.find((i) => i.id === instructorId)
  const defaultColor = instructor?.defaultColor ?? "#d4d4d8"

  return createEmptyForm(
    initialDraft ?? {
      date: "",
      startTime: "09:00",
      endTime: addMinutesToTime("09:00", DEFAULT_CLASS_DURATION),
    },
    instructorId,
    defaultColor
  )
}

export function BookingDialog({
  open,
  onOpenChange,
  mode,
  students,
  instructors,
  examLocations = [],
  vehicles = [],
  licenseTypes = [],
  lockedInstructorId = null,
  booking,
  duplicateFrom,
  creationOrigin = null,
  initialDraft,
  allBookings = [],
  vacation,
  onEnterEdit,
  onCancelEdit,
  onSelectStudent,
  onCreate,
  onUpdate,
  onDelete,
  onCreateVacation,
  onUpdateVacation,
  onDeleteVacation,
  canEdit = true,
}: BookingDialogProps) {
  const getInitialBookingTypeTab = (
    vacationProp: InstructorVacation | null | undefined,
    bookingProp: BookedClass | null | undefined,
    duplicateFromProp: BookedClass | null | undefined
  ): BookingTypeTab => {
    if (vacationProp) return "vacation"
    const reference = bookingProp ?? duplicateFromProp
    if (reference?.classType === "theory" || reference?.classType === "custom") {
      return "other"
    }
    return "class"
  }

  const [bookingTypeTab, setBookingTypeTab] = useState<BookingTypeTab>(
    getInitialBookingTypeTab(vacation, booking, duplicateFrom)
  )
  const [otherClassType, setOtherClassType] = useState<"theory" | "custom">(
    (() => {
      const reference = booking ?? duplicateFrom
      if (reference?.classType === "theory") return "theory"
      if (reference?.classType === "custom") return "custom"
      return "theory"
    })()
  )

  const handleBookingTypeTabChange = (tab: BookingTypeTab) => {
    setBookingTypeTab(tab)
    if (tab === "other") {
      setForm((current) => ({
        ...current,
        classType: otherClassType === "custom" ? "custom" : "theory",
      }))
    }
  }

  const { t } = useTranslation()
  const { formatLessonClassType, formatVehicleType } = useFormat()

  const [form, setForm] = useState<BookingForm>(() =>
    createInitialBookingForm({
      mode,
      booking,
      duplicateFrom,
      initialDraft,
      lockedInstructorId,
      instructors,
    })
  )

  const selectedInstructor = instructors.find(
    (instructor) => instructor.id === form.instructorId
  )
  const viewInstructor = booking
    ? instructors.find((instructor) => instructor.id === booking.instructorId)
    : undefined
  const viewStudent = booking
    ? students.find((student) => student.id === booking.studentId)
    : undefined
  const isViewMode = mode === "view"
  const isEditMode = mode === "edit"
  const [notesTab, setNotesTab] = useState<"admin" | "exam">("admin")
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [availability, setAvailability] = useState<InstructorAvailability | null>(null)
  const [isAvailabilityLoading, setIsAvailabilityLoading] = useState(false)
  const [conflictMessage, setConflictMessage] = useState<string | null>(null)
  const [conflictRequestKey, setConflictRequestKey] = useState<string | null>(null)

  const duration = getClassDuration(form.startTime, form.endTime)
  const shouldSuggestAvailability =
    mode === "create" &&
    creationOrigin === "toolbar" &&
    bookingTypeTab !== "vacation" &&
    Boolean(form.instructorId)

  useEffect(() => {
    if (!shouldSuggestAvailability || !form.instructorId) {
      return
    }

    let cancelled = false
    queueMicrotask(() => {
      if (!cancelled) {
        setIsAvailabilityLoading(true)
        setAvailability(null)
      }
    })

    void api
      .getInstructorAvailability(form.instructorId, duration)
      .then((result) => {
        if (!cancelled) {
          setAvailability(result)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAvailability(null)
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsAvailabilityLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [duration, form.instructorId, shouldSuggestAvailability])

  const shouldValidateConflict =
    mode !== "view" &&
    bookingTypeTab !== "vacation" &&
    Boolean(form.instructorId && form.date && form.startTime && form.endTime)
  const conflictValidationKey = [
    form.studentId,
    form.instructorId,
    form.date,
    form.startTime,
    form.endTime,
    form.vehicleId ?? "",
    form.classType,
  ].join("|")
  const localConflictMessage = useMemo(() => {
    if (!shouldValidateConflict) {
      return null
    }

    const start = timeToMinutes(form.startTime)
    const end = timeToMinutes(form.endTime)
    const studentId = bookingTypeTab === "class" ? form.studentId : ""
    const conflict = allBookings.find((existing) => {
      if (existing.status === "cancelled") return false
      if (isEditMode && existing.id === booking?.id) return false
      if (existing.date !== form.date) return false

      const existingStart = timeToMinutes(existing.startTime)
      const existingEnd = timeToMinutes(existing.endTime)
      if (start >= existingEnd || end <= existingStart) return false

      return (
        existing.instructorId === (lockedInstructorId ?? form.instructorId) ||
        existing.studentId === studentId ||
        Boolean(form.vehicleId && existing.vehicleId === form.vehicleId)
      )
    })

    if (!conflict) return null
    if (conflict.instructorId === (lockedInstructorId ?? form.instructorId)) {
      return t("booking.instructorConflict")
    }
    if (conflict.studentId === studentId) {
      return t("booking.studentConflict")
    }
    return t("booking.vehicleConflict")
  }, [
    allBookings,
    booking?.id,
    bookingTypeTab,
    form.date,
    form.endTime,
    form.instructorId,
    form.startTime,
    form.studentId,
    form.vehicleId,
    isEditMode,
    lockedInstructorId,
    shouldValidateConflict,
    t,
  ])
  const displayedConflictMessage =
    localConflictMessage ??
    (conflictRequestKey === conflictValidationKey ? conflictMessage : null)

  useEffect(() => {
    if (!shouldValidateConflict) {
      return
    }

    let cancelled = false
    void api
      .validateBooking(
        {
          studentId: bookingTypeTab === "class" ? form.studentId : "",
          instructorId: lockedInstructorId ?? form.instructorId,
          date: form.date,
          startTime: form.startTime,
          endTime: form.endTime,
          status: form.status,
          paid: form.paid,
          vehicleType: form.vehicleType,
          vehicleId: form.vehicleId,
          classType: form.classType,
          examLocationId: form.examLocationId,
          className: form.className.trim() || undefined,
          notes: form.notes.trim(),
          examNotes: form.examNotes.trim(),
          color: form.color,
        },
        isEditMode ? booking?.id : undefined
      )
      .then((result) => {
        if (!cancelled) {
          setConflictMessage(result.conflict ? (result.message.startsWith("booking.") ? t(result.message as any) : result.message) : null)
          setConflictRequestKey(conflictValidationKey)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setConflictMessage(null)
          setConflictRequestKey(conflictValidationKey)
        }
      })

    return () => {
      cancelled = true
    }
  }, [
    booking?.id,
    bookingTypeTab,
    conflictValidationKey,
    form,
    isEditMode,
    lockedInstructorId,
    shouldValidateConflict,
  ])

  const handleOpenChange = (value: boolean) => {
    setSubmitError(null)
    onOpenChange(value)
  }

  const selectedStudent = students.find((student) => student.id === form.studentId)

  const licenseProgress = useMemo(() => {
    if (!selectedStudent) return null

    const studentBookings = allBookings.filter((b) => b.studentId === selectedStudent.id)
    const completedClasses = studentBookings
      .filter((c) => c.status === "completed")
      .map((c) => ({
        classType: c.classType,
        durationMinutes: getClassDuration(c.startTime, c.endTime),
      }))

    return calculateProgress(
      selectedStudent.licenseType,
      selectedStudent.registrationType,
      completedClasses,
      licenseTypes
    )
  }, [selectedStudent, allBookings, licenseTypes])

  const getPendingHours = (classType: LessonClassType) => {
    if (!licenseProgress) return null
    const requirement = licenseProgress.requirements.find((r) => r.classType === classType)
    if (!requirement) return null
    return {
      completed: requirement.completedHours,
      minimum: requirement.minimumHours,
      remaining: Math.max(0, requirement.minimumHours - requirement.completedHours),
    }
  }

  const handleStudentChange = (studentId: string) => {
    setForm((current) => ({
      ...current,
      studentId,
      instructorId: lockedInstructorId ? lockedInstructorId : current.instructorId,
    }))
  }

  const handleInstructorChange = (instructorId: string | null) => {
    if (!instructorId) return

    const instructor = instructors.find((i) => i.id === instructorId)
    const instructorColor = instructor?.defaultColor ?? "#d4d4d8"
    const isPresetColor = POPULAR_BOOKING_COLORS.includes(
      instructorColor as (typeof POPULAR_BOOKING_COLORS)[number]
    )

    setForm((current) => ({
      ...current,
      instructorId,
      color: instructorColor,
      colorSource: isPresetColor ? "preset" : "custom",
    }))
  }

  const handleStartTimeChange = (startTime: string) => {
    const duration = getClassDuration(form.startTime, form.endTime)

    setForm((current) => ({
      ...current,
      startTime,
      endTime: addMinutesToTime(startTime, duration),
    }))
  }

  const handleDurationChange = (duration: number) => {
    setForm((current) => ({
      ...current,
      endTime: addMinutesToTime(current.startTime, duration),
    }))
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setSubmitError(null)

    if (bookingTypeTab === "class" && !form.studentId) {
      return
    }

    if (!form.instructorId) {
      return
    }

    if (bookingTypeTab === "class" && !form.vehicleId) {
      setSubmitError(t("booking.vehicleRequired"))
      return
    }

    if (form.classType === "pruefung" && !form.examLocationId) {
      return
    }

    const payload = {
      studentId: bookingTypeTab === "class" ? form.studentId : "",
      instructorId: lockedInstructorId ?? form.instructorId,
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      status: form.status,
      paid: form.paid,
      vehicleType: form.vehicleType,
      vehicleId: form.vehicleId,
      classType: form.classType,
      examLocationId: form.examLocationId,
      className: form.className.trim() || undefined,
      notes: form.notes.trim(),
      examNotes: form.examNotes.trim(),
      color: form.color,
    }

    try {
      if (isEditMode && booking) {
        await onUpdate({ ...payload, id: booking.id })
      } else {
        await onCreate({ ...payload, status: "scheduled", paid: false })
      }
      handleOpenChange(false)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t("booking.saveError")
      setSubmitError(errorMessage.startsWith("booking.") ? t(errorMessage as any) : errorMessage)
    }
  }

  const handleDelete = () => {
    if (!booking) {
      return
    }

    if (!window.confirm(t("booking.deleteConfirm"))) {
      return
    }

    onDelete(booking.id)
    onOpenChange(false)
  }

  const handleMarkCompleted = () => {
    if (!booking || booking.status === "completed") {
      return
    }

    onUpdate({ ...booking, status: "completed" })
  }

  const handleMarkPaid = () => {
    if (!booking || booking.paid) {
      return
    }

    onUpdate({ ...booking, paid: true })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="flex max-h-[calc(100dvh-2rem)] flex-col gap-4 overflow-hidden sm:max-w-lg"
        initialFocus={false}
      >
        {isViewMode && vacation ? (
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
            <DialogHeader className="shrink-0">
              <DialogTitle>{t("vacation.details")}</DialogTitle>
              <DialogDescription />
            </DialogHeader>

            <div className="min-h-0 flex-1 overflow-y-auto">
              <VacationDetailsPanel
                vacation={vacation}
                instructor={instructors.find((i) => i.id === vacation.instructorId)}
              />
            </div>

            {canEdit ? (
              <DialogFooter className="!justify-between w-full shrink-0 items-center border-t border-border pt-4">
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    if (!vacation || !onDeleteVacation) {
                      return
                    }
                    if (!window.confirm(t("vacation.deleteConfirm"))) {
                      return
                    }
                    onDeleteVacation(vacation.id)
                    handleOpenChange(false)
                  }}
                >
                  <ActionIcon icon={Trash2Icon} />
                  {t("common.delete")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={onEnterEdit}
                >
                  <ActionIcon icon={PencilIcon} />
                  {t("common.edit")}
                </Button>
              </DialogFooter>
            ) : null}
          </div>
        ) : isViewMode && booking ? (
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
            <DialogHeader className="shrink-0">
              <DialogTitle>{t("booking.viewClass")}</DialogTitle>
              <DialogDescription />
            </DialogHeader>

            <div className="min-h-0 flex-1 overflow-y-auto">
              <BookingDetailsPanel
                booking={booking}
                student={viewStudent}
                instructor={viewInstructor}
                examLocations={examLocations}
                vehicles={vehicles}
                onSelectStudent={
                  onSelectStudent
                    ? (studentId) => {
                        onSelectStudent(studentId)
                        handleOpenChange(false)
                      }
                    : undefined
                }
              />
            </div>

            {canEdit && !lockedInstructorId ? (
              <DialogFooter className="!justify-between w-full shrink-0 flex-wrap items-center border-t border-border pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  {onEnterEdit ? (
                    <Button
                      type="button"
                      variant="default"
                      size="sm"
                      onClick={onEnterEdit}
                    >
                      <ActionIcon icon={PencilIcon} />
                      {t("common.edit")}
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={handleDelete}
                  >
                    <ActionIcon icon={Trash2Icon} />
                    {t("common.delete")}
                  </Button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {booking.status !== "completed" && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className={classActionStyles.completed}
                      onClick={handleMarkCompleted}
                      disabled={(booking.status as string) === "completed"}
                    >
                      <ActionIcon icon={CheckIcon} />
                      {t("status.completed")}
                    </Button>
                  )}
                  {!booking.paid && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className={classActionStyles.paid}
                      onClick={handleMarkPaid}
                      disabled={booking.paid}
                    >
                      <ActionIcon icon={EuroIcon} />
                      {t("booking.paid")}
                    </Button>
                  )}
                </div>
              </DialogFooter>
            ) : null}
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
            <DialogHeader className="shrink-0">
              <DialogTitle>
                {isEditMode
                  ? t("booking.editClass")
                  : duplicateFrom
                    ? t("booking.duplicate")
                    : bookingTypeTab === "vacation"
                      ? t("vacation.newVacation")
                      : bookingTypeTab === "other"
                        ? t("bookingType.theory")
                        : t("booking.newClass")}
              </DialogTitle>
              <DialogDescription className="h-4" />
            </DialogHeader>

            {!isEditMode && !duplicateFrom && (
              <div className="flex items-center gap-2">
                <BookingTypeTabs
                  value={bookingTypeTab}
                  onChange={handleBookingTypeTabChange}
                />
              </div>
            )}

            {bookingTypeTab === "vacation" ? (
              <VacationForm
                mode={mode}
                instructors={instructors}
                lockedInstructorId={lockedInstructorId}
                vacation={vacation}
                initialDraft={
                  initialDraft
                    ? {
                        startDate: initialDraft.date,
                        endDate: initialDraft.date,
                      }
                    : undefined
                }
                onCreate={(payload) => {
                  onCreateVacation?.(payload)
                  handleOpenChange(false)
                }}
                onUpdate={(updated) => {
                  onUpdateVacation?.(updated)
                  handleOpenChange(false)
                }}
                onDelete={onDeleteVacation}
                onCancel={onCancelEdit}
              />
            ) : (
              <form
                onSubmit={handleSubmit}
                className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden"
              >
                <div className="grid min-h-0 flex-1 gap-3 overflow-y-auto py-3">
              {bookingTypeTab === "class" ? (
                <StudentAutocomplete
                  students={students}
                  value={form.studentId}
                  onChange={handleStudentChange}
                  required
                />
              ) : null}

              <div className="grid gap-2">
                <Label>{t("booking.instructor")}</Label>
                {lockedInstructorId ? (
                  <Input
                    value={
                      selectedInstructor
                        ? `${selectedInstructor.firstName} ${selectedInstructor.lastName}`
                        : ""
                    }
                    readOnly
                    aria-readonly
                  />
                ) : (
                  <Select
                    value={form.instructorId}
                    onValueChange={handleInstructorChange}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t("booking.selectInstructor")}>
                        {form.instructorId
                          ? instructors.find((i) => i.id === form.instructorId)
                              ?.firstName +
                            " " +
                            instructors.find((i) => i.id === form.instructorId)
                              ?.lastName
                          : ""}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {instructors.map((instructor) => (
                        <SelectItem key={instructor.id} value={instructor.id}>
                          {instructor.firstName} {instructor.lastName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              {bookingTypeTab !== "class" ? (
                <>
                  <div className="grid gap-2">
                    <Label>{t("booking.classType")}</Label>
                    <Select
                      value={otherClassType}
                      onValueChange={(value) => {
                        setOtherClassType(value as "theory" | "custom")
                        setForm((current) => ({
                          ...current,
                          classType: value as "theory" | "custom",
                        }))
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue>
                          {otherClassType === "theory"
                            ? t("classType.theory")
                            : t("classType.custom")}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="theory">{t("classType.theory")}</SelectItem>
                        <SelectItem value="custom">{t("classType.custom")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="class-name">{t("booking.className")}</Label>
                    <Input
                      id="class-name"
                      value={form.className}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          className: event.target.value,
                        }))
                      }
                      placeholder={t("booking.enterClassName")}
                      required
                    />
                  </div>
                </>
              ) : null}

              {bookingTypeTab === "other" ? null : (
              <div className="grid gap-2">
                <Label>{t("booking.classType")}</Label>
                {licenseProgress && licenseProgress.totalMinimumHours > 0 && (
                  <div className="flex items-center justify-between text-xs text-muted-foreground px-2">
                    <span>{t("booking.licenseProgress")}</span>
                    <span className="font-medium">
                      {licenseProgress.totalCompletedHours.toFixed(1)}h / {licenseProgress.totalMinimumHours}h
                    </span>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2">
                  {([
                    "fahruebungsstunde",
                    "nachfahrt",
                    "autobahnfahrt",
                    "uberlandfahrt",
                    ...(selectedStudent?.licenseType === "class-b197" ? ["manual" as LessonClassType] : []),
                    "pruefung",
                  ] as LessonClassType[]).map((classType) => (
                    <button
                      key={classType}
                      type="button"
                      onClick={() => {
                        setForm((current) => ({
                          ...current,
                          classType,
                        }))
                      }}
                      className={cn(
                        "flex items-center justify-between rounded-lg border px-3 py-2 text-left transition-colors",
                        form.classType === classType
                          ? "border-primary bg-primary/10"
                          : "border-border hover:bg-muted/50"
                      )}
                    >
                      <span className="text-sm font-medium">
                        {formatLessonClassType(classType)}
                      </span>
                      {(() => {
                        const pending = getPendingHours(classType)
                        if (pending === null) return null
                        if (pending.completed >= pending.minimum) {
                          return <CheckIcon className="size-4 text-green-500" />
                        }
                        return (
                          <span className="text-xs text-muted-foreground">
                            {pending.completed.toFixed(1)}h / {pending.minimum}h
                          </span>
                        )
                      })()}
                    </button>
                  ))}
                </div>
              </div>
              )}

              {bookingTypeTab === "other" ? null : (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label>{t("booking.vehicleType")}</Label>
                  <Select
                    value={form.vehicleType}
                    onValueChange={(value) =>
                      setForm((current) => ({
                        ...current,
                        vehicleType: value as VehicleType,
                      }))
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t("booking.vehicleType")}>
                        {form.vehicleType && formatVehicleType(form.vehicleType)}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manual">{formatVehicleType("manual")}</SelectItem>
                      <SelectItem value="automatic">{formatVehicleType("automatic")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label>
                    {t("booking.vehicle")}
                    {bookingTypeTab === "class" && (
                      <span className="ml-0.5 text-red-500">*</span>
                    )}
                  </Label>
                  <Select
                    value={form.vehicleId || ""}
                    onValueChange={(value) => {
                      const vehicle = vehicles.find((item) => item.id === value)
                      setForm((current) => ({
                        ...current,
                        vehicleId: value || undefined,
                        vehicleType: vehicle?.vehicleType ?? current.vehicleType,
                      }))
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t("booking.selectVehicle")}>
                        {form.vehicleId
                          ? vehicles.find((v) => v.id === form.vehicleId)?.name
                          : ""}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {vehicles
                        .filter((vehicle) => vehicle.vehicleType === form.vehicleType)
                        .map((vehicle) => (
                        <SelectItem key={vehicle.id} value={vehicle.id}>
                          {vehicle.name} ({vehicle.licensePlate})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              )}

              <div className="grid gap-2">
                <Label htmlFor="class-date">{t("booking.date")}</Label>
                <Input
                  id="class-date"
                  type="date"
                  value={form.date}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      date: event.target.value,
                    }))
                  }
                  required
                  className="relative [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:left-3 pl-8"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="class-start">{t("booking.startTime")}</Label>
                  <div className="flex gap-2">
                    <Input
                      id="class-start"
                      type="time"
                      value={form.startTime}
                      onChange={(event) =>
                        handleStartTimeChange(event.target.value)
                      }
                      required
                    />
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="class-end">{t("booking.endTime")}</Label>
                  <Input
                    id="class-end"
                    type="time"
                    value={form.endTime}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        endTime: event.target.value,
                      }))
                    }
                    required
                  />
                </div>
              </div>

              {displayedConflictMessage ? (
                <>
                  <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {t("booking.scheduleConflict")}: {displayedConflictMessage}
                  </div>
                  {shouldSuggestAvailability ? (
                    <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
                      {isAvailabilityLoading ? (
                        <p className="text-sm text-muted-foreground">
                          {t("booking.findingAvailability")}
                        </p>
                      ) : availability?.available ? (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-medium">{t("booking.nextAvailableTime")}</p>
                            <p className="text-sm text-muted-foreground">
                              {availability.date} · {availability.startTime}–{availability.endTime}
                            </p>
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setForm((current) => ({
                                ...current,
                                date: availability.date,
                                startTime: availability.startTime,
                                endTime: availability.endTime,
                              }))
                            }
                          >
                            {t("booking.useSuggestion")}
                          </Button>
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          {t("booking.noAvailability")}
                        </p>
                      )}
                    </div>
                  ) : null}
                </>
              ) : null}

              {bookingTypeTab === "other" ? null : (
              <div className="grid gap-2">
                <Label>{t("booking.classDuration")}</Label>
                <div className="grid grid-cols-2 gap-2">
                  {CLASS_DURATION_OPTIONS.map((duration) => {
                    const isSelected =
                      getClassDuration(form.startTime, form.endTime) === duration

                    return (
                      <button
                        key={duration}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleDurationChange(duration)}
                        className={cn(
                          "h-10 rounded-lg border border-border px-3 text-sm font-medium transition-colors",
                          isSelected
                            ? "bg-primary text-primary-foreground"
                            : "bg-background text-foreground hover:bg-muted"
                        )}
                      >
                        {duration} {t("booking.minutes")}
                      </button>
                    )
                  })}
                </div>
              </div>
              )}


              {form.classType === "pruefung" && (
                <div className="grid gap-2">
                  <Label>{t("booking.examLocation")}</Label>
                  <Select
                    value={form.examLocationId || ""}
                    onValueChange={(value) =>
                      setForm((current) => ({
                        ...current,
                        examLocationId: value || undefined,
                      }))
                    }
                    required
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t("booking.selectExamLocation")}>
                        {form.examLocationId
                          ? examLocations.find((loc) => loc.id === form.examLocationId)?.name
                          : ""}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {examLocations.map((location) => (
                        <SelectItem key={location.id} value={location.id}>
                          {location.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label>{t("booking.status")}</Label>
                  <Select
                    value={form.status}
                    onValueChange={(value) =>
                      setForm((current) => ({
                        ...current,
                        status: value as ClassStatus,
                      }))
                    }
                    disabled={!isEditMode}
                  >
                    <SelectTrigger className="w-full text-sm">
                      <SelectValue>
                        {form.status === "scheduled" && t("status.scheduled")}
                        {form.status === "completed" && t("status.completed")}
                        {form.status === "cancelled" && t("status.cancelled")}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="scheduled">{t("status.scheduled")}</SelectItem>
                      <SelectItem value="completed">{t("status.completed")}</SelectItem>
                      <SelectItem value="cancelled">{t("status.cancelled")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {bookingTypeTab === "other" ? null : (
                <div className="grid gap-2">
                  <div className="flex items-center justify-center gap-2 pt-4">
                    <Label htmlFor="paid-switch">{t("booking.paid")}</Label>
                    <Switch
                      id="paid-switch"
                      checked={form.paid}
                      onCheckedChange={(checked) =>
                        setForm((current) => ({
                          ...current,
                          paid: checked,
                        }))
                      }
                      aria-label={t("booking.togglePaid")}
                    />
                  </div>
                </div>
                )}
              </div>

              <CollapsibleSection title={t("booking.notesAndColor")}>
                <div className="grid gap-2">
                  <div className="flex items-center gap-1 rounded-lg border border-border p-0.5 w-fit">
                    <button
                      type="button"
                      onClick={() => setNotesTab("admin")}
                      className={cn(
                        "rounded-md px-2 py-1 text-xs font-medium transition-colors",
                        notesTab === "admin"
                          ? "bg-muted text-foreground"
                          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                      )}
                    >
                      {t("booking.adminNotes")}
                    </button>
                    {form.classType === "pruefung" && (
                      <button
                        type="button"
                        onClick={() => setNotesTab("exam")}
                        className={cn(
                          "rounded-md px-2 py-1 text-xs font-medium transition-colors",
                          notesTab === "exam"
                            ? "bg-muted text-foreground"
                            : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                        )}
                      >
                        {t("booking.examNotes")}
                      </button>
                    )}
                  </div>
                  <Textarea
                    id="class-notes"
                    value={notesTab === "admin" ? form.notes : form.examNotes}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        ...(notesTab === "admin" ? { notes: event.target.value } : { examNotes: event.target.value }),
                      }))
                    }
                    placeholder={notesTab === "admin" ? t("booking.adminNotes") : t("booking.examNotes")}
                    rows={3}
                  />
                </div>

                <div className="grid gap-2">
                  <Label>{t("booking.color")}</Label>
                  <div className="flex flex-wrap gap-2">
                    {POPULAR_BOOKING_COLORS.map((presetColor: string) => {
                      const isSelected =
                        form.colorSource === "preset" && form.color === presetColor

                      return (
                        <button
                          key={presetColor}
                          type="button"
                          aria-label={`${t("booking.selectColor")}: ${presetColor}`}
                          aria-pressed={isSelected}
                          className={cn(
                            "size-8 shrink-0 rounded-full ring-2 ring-offset-2 ring-offset-background transition-shadow",
                            isSelected
                              ? "ring-foreground"
                              : "ring-transparent hover:ring-border",
                          )}
                          style={{ backgroundColor: presetColor }}
                          onClick={() =>
                            setForm((current) => ({
                              ...current,
                              color: presetColor,
                              colorSource: "preset",
                            }))
                          }
                        />
                      )
                    })}
                  </div>
                </div>
              </CollapsibleSection>
            </div>

            {submitError && (
              <div className="text-sm text-destructive">{submitError}</div>
            )}

            <DialogFooter className="w-full shrink-0 flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:justify-between">
              <div className="flex gap-2">
                {isEditMode && canEdit ? (
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={handleDelete}
                  >
                    <ActionIcon icon={Trash2Icon} />
                    {t("common.delete")}
                  </Button>
                ) : null}
              </div>
              <div className="flex gap-2">
                {isEditMode && onCancelEdit ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onCancelEdit}
                  >
                    {t("common.cancel")}
                  </Button>
                ) : null}
                <Button type="submit" className="w-full sm:w-auto">
                  {isEditMode ? t("common.save") : t("booking.newClass")}
                </Button>
              </div>
            </DialogFooter>
          </form>
        )}
      </div>
    )}
  </DialogContent>
</Dialog>
)
}
