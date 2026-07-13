import { useMemo, useState } from "react"

import { BookingDetailsPanel } from "@/components/calendar/booking-details-panel"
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
import { createDuplicateBookingForm } from "@/lib/duplicate-booking"
import { calculateProgress } from "@/lib/license-requirements"
import { formatLessonClassType, formatVehicleType } from "@/lib/format"
import { cn } from "@/lib/utils"
import type {
  BookedClass,
  ClassStatus,
  LessonClassType,
  VehicleType,
} from "@/types/classes"
import type { Instructor, Student } from "@/types/people"
import { ActionIcon, classActionStyles } from "@/components/class-status-badge"
import { CheckIcon, ChevronDownIcon, ChevronRightIcon, EuroIcon, PencilIcon, Trash2Icon } from "lucide-react"
import { addDays, toDateKey } from "@/lib/calendar"

const POPULAR_BOOKING_COLORS = [
  "#ef4444",
  "#f59e0b",
  "#22c55e",
  "#06b6d4",
  "#3b82f6",
  "#a855f7",
] as const

const CLASS_DURATION_OPTIONS = [30, 45, 90, 120] as const
const DEFAULT_CLASS_DURATION = 90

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
  vehicles?: { id: string; name: string; licensePlate: string }[]
  lockedInstructorId?: string | null
  booking?: BookedClass | null
  duplicateFrom?: BookedClass | null
  initialDraft?: BookingDraft
  allBookings?: BookedClass[]
  onEnterEdit?: () => void
  onCancelEdit?: () => void
  onSelectStudent?: (studentId: string) => void
  onCreate: (booking: Omit<BookedClass, "id">) => void
  onUpdate: (booking: BookedClass) => void
  onDelete: (bookingId: string) => void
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
    notes: "",
    examNotes: "",
    status: "scheduled",
    paid: false,
    color: defaultColor,
    colorSource: "preset",
  }
}

function formFromBooking(booking: BookedClass): BookingForm {
  return {
    studentId: booking.studentId,
    instructorId: booking.instructorId,
    date: booking.date,
    startTime: booking.startTime,
    endTime: booking.endTime,
    vehicleType: booking.vehicleType,
    vehicleId: booking.vehicleId,
    classType: booking.classType,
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
      endTime: "10:30",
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
  lockedInstructorId = null,
  booking,
  duplicateFrom,
  initialDraft,
  allBookings = [],
  onEnterEdit,
  onCancelEdit,
  onSelectStudent,
  onCreate,
  onUpdate,
  onDelete,
  canEdit = true,
}: BookingDialogProps) {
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
  const [showRecommendedTimes, setShowRecommendedTimes] = useState(false)
  const [notesTab, setNotesTab] = useState<"admin" | "exam">("admin")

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
      completedClasses
    )
  }, [selectedStudent, allBookings])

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

  const availableDates = useMemo(() => {
    if (!form.instructorId || mode !== "create") return []

    const instructorBookings = allBookings.filter(
      (b) => b.instructorId === form.instructorId
    )
    const today = new Date()
    const dateSlots: { date: string; times: string[] }[] = []

    for (let i = 0; i < 30 && dateSlots.length < 15; i++) {
      const date = addDays(today, i)
      const dateKey = toDateKey(date)

      // Get bookings for this date
      const dayBookings = instructorBookings.filter((b) => b.date === dateKey)

      // Calculate available time slots (assuming 1.5 hour slots from 6 AM to 8 PM)
      const availableTimes: string[] = []
      const startHour = 6
      const endHour = 20
      const slotDuration = getClassDuration(form.startTime, form.endTime)

      for (let hour = startHour; hour < endHour; hour++) {
        const slotStart = `${String(hour).padStart(2, '0')}:00`
        const slotEnd = addMinutesToTime(slotStart, slotDuration)

        // Check if this slot conflicts with any booking
        const hasConflict = dayBookings.some((booking) => {
          const bookingStart = booking.startTime
          const bookingEnd = booking.endTime
          return (
            (slotStart >= bookingStart && slotStart < bookingEnd) ||
            (slotEnd > bookingStart && slotEnd <= bookingEnd) ||
            (slotStart <= bookingStart && slotEnd >= bookingEnd)
          )
        })

        if (!hasConflict) {
          availableTimes.push(`${slotStart} - ${slotEnd}`)
        }
      }

      // Only add dates that have at least one available slot
      if (availableTimes.length > 0) {
        dateSlots.push({ date: dateKey, times: availableTimes })
      }
    }

    return dateSlots
  }, [form.instructorId, form.startTime, form.endTime, allBookings, mode])

  const allAvailableSlots = useMemo(() => {
    return availableDates.flatMap((slot) =>
      slot.times.map((time) => ({ date: slot.date, time: time.split(" - ")[0] }))
    )
  }, [availableDates])

  const categorizedSlots = useMemo(() => {
    // Filter slots for the selected date only
    const slotsForSelectedDate = form.date 
      ? allAvailableSlots.filter(slot => slot.date === form.date)
      : allAvailableSlots.slice(0, 15)
    
    // If no slots available, return empty
    if (slotsForSelectedDate.length === 0) {
      return { morning: [], afternoon: [], evening: [] }
    }
    
    const morning = slotsForSelectedDate.filter(slot => {
      const hour = parseInt(slot.time.split(":")[0])
      return hour >= 6 && hour < 12
    }).slice(0, 3)
    
    const afternoon = slotsForSelectedDate.filter(slot => {
      const hour = parseInt(slot.time.split(":")[0])
      return hour >= 12 && hour < 18
    }).slice(0, 3)
    
    const evening = slotsForSelectedDate.filter(slot => {
      const hour = parseInt(slot.time.split(":")[0])
      return hour >= 18 && hour < 20
    }).slice(0, 3)
    
    return { morning, afternoon, evening }
  }, [allAvailableSlots, form.date])

  const displayedSlots = allAvailableSlots.slice(0, 5)

  const hasSelectedSlot = form.date && form.startTime && displayedSlots.some(
    slot => slot.date === form.date && slot.time === form.startTime
  )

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

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()

    if (!form.studentId || !form.instructorId) {
      return
    }

    if (form.classType === "pruefung" && !form.examLocationId) {
      return
    }

    const payload = {
      studentId: form.studentId,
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
      notes: form.notes.trim(),
      examNotes: form.examNotes.trim(),
      color: form.color,
    }

    if (isEditMode && booking) {
      onUpdate({ ...payload, id: booking.id })
    } else {
      onCreate({ ...payload, status: "scheduled", paid: false })
    }

    onOpenChange(false)
  }

  const handleDelete = () => {
    if (!booking) {
      return
    }

    if (!window.confirm("Delete this class? This action cannot be undone.")) {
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="flex max-h-[calc(100dvh-2rem)] flex-col gap-4 overflow-hidden sm:max-w-lg"
        initialFocus={false}
      >
        {isViewMode && booking ? (
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
            <DialogHeader className="shrink-0">
              <DialogTitle>Class details</DialogTitle>
              <DialogDescription />
            </DialogHeader>

            <div className="min-h-0 flex-1 overflow-y-auto">
              <BookingDetailsPanel
                booking={booking}
                student={viewStudent}
                instructor={viewInstructor}
                examLocations={examLocations}
                onSelectStudent={
                  onSelectStudent
                    ? (studentId) => {
                        onSelectStudent(studentId)
                        onOpenChange(false)
                      }
                    : undefined
                }
              />
            </div>

            {canEdit && !lockedInstructorId ? (
              <DialogFooter className="!justify-between w-full shrink-0 items-center border-t border-border pt-4">
                <div className="flex items-center gap-2">
                  {onEnterEdit ? (
                    <Button
                      type="button"
                      variant="default"
                      size="sm"
                      onClick={onEnterEdit}
                    >
                      <ActionIcon icon={PencilIcon} />
                      Edit
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={handleDelete}
                  >
                    <ActionIcon icon={Trash2Icon} />
                    Delete
                  </Button>
                </div>
                <div className="flex items-center gap-2">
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
                      Completed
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
                      Paid
                    </Button>
                  )}
                </div>
              </DialogFooter>
            ) : null}
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden"
          >
            <DialogHeader className="shrink-0">
              <DialogTitle>
                {isEditMode
                  ? "Edit class"
                  : duplicateFrom
                    ? "Duplicate class"
                    : "New class"}
              </DialogTitle>
              <DialogDescription className="h-4" />
            </DialogHeader>

            <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto py-4">
              <StudentAutocomplete
                students={students}
                value={form.studentId}
                onChange={handleStudentChange}
                required
              />

              <div className="grid gap-2">
                <Label>Instructor</Label>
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
                      <SelectValue placeholder="Select instructor">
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

              <div className="grid gap-2">
                <Label>Class type</Label>
                {licenseProgress && licenseProgress.totalMinimumHours > 0 && (
                  <div className="flex items-center justify-between text-xs text-muted-foreground px-2">
                    <span>License requirements progress:</span>
                    <span className="font-medium">
                      {licenseProgress.totalCompletedHours.toFixed(1)}h / {licenseProgress.totalMinimumHours}h
                    </span>
                  </div>
                )}
                <div className="grid gap-2">
                  {(["nachfahrt", "autobahnfahrt", "uberlandfahrt", "fahruebungsstunde", "pruefung"] as LessonClassType[]).map((classType) => (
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
                      {getPendingHours(classType) !== null && (
                        <span className="text-xs text-muted-foreground">
                          {getPendingHours(classType)!.completed.toFixed(1)}h
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label>Vehicle type</Label>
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
                      <SelectValue placeholder="Select vehicle type">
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
                  <Label>Vehicle</Label>
                  <Select
                    value={form.vehicleId || ""}
                    onValueChange={(value) =>
                      setForm((current) => ({
                        ...current,
                        vehicleId: value || undefined,
                      }))
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select vehicle">
                        {form.vehicleId
                          ? vehicles.find((v) => v.id === form.vehicleId)?.name
                          : ""}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {vehicles.map((vehicle) => (
                        <SelectItem key={vehicle.id} value={vehicle.id}>
                          {vehicle.name} ({vehicle.licensePlate})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="class-date">Date</Label>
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
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="class-start">Start time</Label>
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
                    <button
                      type="button"
                      onClick={() => setShowRecommendedTimes(!showRecommendedTimes)}
                      className="shrink-0 mt-2"
                      aria-label="Toggle recommended times"
                    >
                      {showRecommendedTimes ? (
                        <ChevronDownIcon className="size-4 text-muted-foreground" />
                      ) : (
                        <ChevronRightIcon className="size-4 text-muted-foreground" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid gap-2">
                <Label>Class duration</Label>
                <div className="grid grid-cols-4 gap-2">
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
                        {duration} min
                      </button>
                    )
                  })}
                </div>
              </div>

              {mode === "create" && showRecommendedTimes && displayedSlots.length > 0 && !hasSelectedSlot && (
                <div className="grid grid-cols-3 gap-4 mt-1">
                  <div className="flex flex-col gap-1">
                    <div className="text-xs font-medium text-muted-foreground mb-1">Morning</div>
                    {categorizedSlots.morning.slice(0, 3).map((slot) => (
                      <button
                        key={`${slot.date}-${slot.time}`}
                        type="button"
                        onClick={() => {
                          const endTime = addMinutesToTime(
                            slot.time,
                            getClassDuration(form.startTime, form.endTime)
                          )
                          setForm((current) => ({
                            ...current,
                            date: slot.date,
                            startTime: slot.time,
                            endTime,
                          }))
                        }}
                        className={cn(
                          "text-xs px-2 py-1.5 rounded-md transition-colors text-left w-full",
                          form.date === slot.date && form.startTime === slot.time
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted hover:bg-muted/80"
                        )}
                      >
                        {slot.time}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="text-xs font-medium text-muted-foreground mb-1">Afternoon</div>
                    {categorizedSlots.afternoon.slice(0, 3).map((slot) => (
                      <button
                        key={`${slot.date}-${slot.time}`}
                        type="button"
                        onClick={() => {
                          const endTime = addMinutesToTime(
                            slot.time,
                            getClassDuration(form.startTime, form.endTime)
                          )
                          setForm((current) => ({
                            ...current,
                            date: slot.date,
                            startTime: slot.time,
                            endTime,
                          }))
                        }}
                        className={cn(
                          "text-xs px-2 py-1.5 rounded-md transition-colors text-left w-full",
                          form.date === slot.date && form.startTime === slot.time
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted hover:bg-muted/80"
                        )}
                      >
                        {slot.time}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="text-xs font-medium text-muted-foreground mb-1">Evening</div>
                    {categorizedSlots.evening.slice(0, 3).map((slot) => (
                      <button
                        key={`${slot.date}-${slot.time}`}
                        type="button"
                        onClick={() => {
                          const endTime = addMinutesToTime(
                            slot.time,
                            getClassDuration(form.startTime, form.endTime)
                          )
                          setForm((current) => ({
                            ...current,
                            date: slot.date,
                            startTime: slot.time,
                            endTime,
                          }))
                        }}
                        className={cn(
                          "text-xs px-2 py-1.5 rounded-md transition-colors text-left w-full",
                          form.date === slot.date && form.startTime === slot.time
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted hover:bg-muted/80"
                        )}
                      >
                        {slot.time}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {form.classType === "pruefung" && (
                <div className="grid gap-2">
                  <Label>Location</Label>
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
                      <SelectValue placeholder="Select exam location">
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
                  <Label>Status</Label>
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
                        {form.status === "scheduled" && "Scheduled"}
                        {form.status === "completed" && "Completed"}
                        {form.status === "cancelled" && "Cancelled"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <div className="flex items-center justify-center gap-2 pt-4">
                    <Label htmlFor="paid-switch">Paid</Label>
                    <Switch
                      id="paid-switch"
                      checked={form.paid}
                      onCheckedChange={(checked) =>
                        setForm((current) => ({
                          ...current,
                          paid: checked,
                        }))
                      }
                      aria-label="Toggle paid status"
                    />
                  </div>
                </div>
              </div>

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
                    Admin notes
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
                      Exam notes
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
                  placeholder={notesTab === "admin" ? "Admin notes" : "Exam notes"}
                  rows={3}
                />
              </div>

              <div className="grid gap-2">
                <Label>Color</Label>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_BOOKING_COLORS.map((presetColor: string) => {
                    const isSelected =
                      form.colorSource === "preset" && form.color === presetColor

                    return (
                      <button
                        key={presetColor}
                        type="button"
                        aria-label={`Select ${presetColor}`}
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
            </div>

            <DialogFooter className="w-full shrink-0 flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:justify-between">
              <div className="flex gap-2">
                {isEditMode && canEdit ? (
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={handleDelete}
                  >
                    <ActionIcon icon={Trash2Icon} />
                    Delete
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
                    Cancel
                  </Button>
                ) : null}
                <Button type="submit" className="w-full sm:w-auto">
                  {isEditMode ? "Save changes" : "Create class"}
                </Button>
              </div>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
