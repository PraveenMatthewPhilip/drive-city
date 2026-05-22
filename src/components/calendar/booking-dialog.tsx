import { useState } from "react"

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
import { addMinutesToTime } from "@/lib/calendar"
import { createDuplicateBookingForm } from "@/lib/duplicate-booking"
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
import { CheckIcon, EuroIcon, PencilIcon, Trash2Icon } from "lucide-react"

const POPULAR_BOOKING_COLORS = [
  "#ef4444",
  "#f59e0b",
  "#22c55e",
  "#06b6d4",
  "#3b82f6",
  "#a855f7",
] as const

export type BookingDraft = {
  date: string
  startTime: string
  endTime: string
}

type BookingDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: "create" | "view" | "edit"
  canEdit?: boolean
  students: Student[]
  instructors: Instructor[]
  examLocations?: { id: string; name: string; address: string }[]
  lockedInstructorId?: string | null
  booking?: BookedClass | null
  duplicateFrom?: BookedClass | null
  initialDraft?: BookingDraft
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
  classType: LessonClassType
  examLocationId?: string
  notes: string
  status: ClassStatus
  paid: boolean
  color: string
  colorSource: "preset" | "custom"
}

function createEmptyForm(
  initialDraft: BookingDraft,
  instructorId = "",
  defaultColor = "#d4d4d8"
): BookingForm {
  return {
    studentId: "",
    instructorId,
    date: initialDraft.date,
    startTime: initialDraft.startTime,
    endTime: initialDraft.endTime,
    vehicleType: "automatic",
    classType: "fahruebungsstunde",
    notes: "",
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
    classType: booking.classType,
    notes: booking.notes,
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
  lockedInstructorId = null,
  booking,
  duplicateFrom,
  initialDraft,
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

  const handleStudentChange = (studentId: string) => {
    const student = students.find((item) => item.id === studentId)

    setForm((current) => ({
      ...current,
      studentId,
      instructorId: lockedInstructorId
        ? lockedInstructorId
        : (student?.defaultInstructorId ?? current.instructorId),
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
    setForm((current) => ({
      ...current,
      startTime,
      endTime: addMinutesToTime(startTime, 90),
    }))
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()

    if (!form.studentId || !form.instructorId) {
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
      classType: form.classType,
      examLocationId: form.examLocationId,
      notes: form.notes.trim(),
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

            {canEdit ? (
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
              <DialogDescription>
                {isEditMode
                  ? "Update the class details below."
                  : duplicateFrom
                    ? "Choose a new date and time for this class."
                    : "Schedule a class on the calendar. The instructor defaults from the selected student."}
              </DialogDescription>
            </DialogHeader>

            <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto py-2">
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

              <div className="grid gap-4 sm:grid-cols-3">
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

                <div className="grid gap-2">
                  <Label htmlFor="class-end">End time</Label>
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
                  <Label>Class type</Label>
                  <Select
                    value={form.classType}
                    onValueChange={(value) =>
                      setForm((current) => ({
                        ...current,
                        classType: value as LessonClassType,
                      }))
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select class type">
                        {form.classType && formatLessonClassType(form.classType)}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="nachfahrt">{formatLessonClassType("nachfahrt")}</SelectItem>
                      <SelectItem value="autobahnfahrt">
                        {formatLessonClassType("autobahnfahrt")}
                      </SelectItem>
                      <SelectItem value="uberlandfahrt">
                        {formatLessonClassType("uberlandfahrt")}
                      </SelectItem>
                      <SelectItem value="fahruebungsstunde">
                        {formatLessonClassType("fahruebungsstunde")}
                      </SelectItem>
                      <SelectItem value="pruefung">{formatLessonClassType("pruefung")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {form.classType === "pruefung" && (
                <div className="grid gap-2">
                  <Label>Exam location</Label>
                  <Select
                    value={form.examLocationId || ""}
                    onValueChange={(value) =>
                      setForm((current) => ({
                        ...current,
                        examLocationId: value || undefined,
                      }))
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select exam location">
                        {form.examLocationId
                          ? examLocations.find((loc) => loc.id === form.examLocationId)
                              ?.name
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
                  <div className="flex items-center justify-center gap-2">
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
                <Label htmlFor="class-notes">Notes</Label>
                <Textarea
                  id="class-notes"
                  value={form.notes}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      notes: event.target.value,
                    }))
                  }
                  placeholder="Optional notes for this class..."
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
