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
import type {
  BookedClass,
  ClassStatus,
  LessonClassType,
  VehicleType,
} from "@/types/classes"
import type { Instructor, Student } from "@/types/people"
import { ActionIcon, classActionStyles } from "@/components/class-status-badge"
import { CheckIcon, EuroIcon, PencilIcon, Trash2Icon } from "lucide-react"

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
  notes: string
  status: ClassStatus
  paid: boolean
}

function createEmptyForm(
  initialDraft: BookingDraft,
  instructorId = ""
): BookingForm {
  return {
    studentId: "",
    instructorId,
    date: initialDraft.date,
    startTime: initialDraft.startTime,
    endTime: initialDraft.endTime,
    vehicleType: "manual",
    classType: "fahruebungsstunde",
    notes: "",
    status: "scheduled",
    paid: false,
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
  }
}

function createInitialBookingForm({
  mode,
  booking,
  duplicateFrom,
  initialDraft,
  lockedInstructorId,
}: {
  mode: "create" | "view" | "edit"
  booking?: BookedClass | null
  duplicateFrom?: BookedClass | null
  initialDraft?: BookingDraft
  lockedInstructorId?: string | null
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

  return createEmptyForm(
    initialDraft ?? {
      date: "",
      startTime: "09:00",
      endTime: "10:30",
    },
    lockedInstructorId ?? ""
  )
}

export function BookingDialog({
  open,
  onOpenChange,
  mode,
  students,
  instructors,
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
      notes: form.notes.trim(),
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
              <DialogDescription>Scheduled lesson overview</DialogDescription>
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
              <DialogFooter className="w-full shrink-0 items-center justify-between border-t border-border pt-4">
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    className={classActionStyles.completed}
                    onClick={handleMarkCompleted}
                    disabled={booking.status === "completed"}
                    aria-label="Mark as completed"
                    title="Mark as completed"
                  >
                    <ActionIcon icon={CheckIcon} />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    className={classActionStyles.paid}
                    onClick={handleMarkPaid}
                    disabled={booking.paid}
                    aria-label="Mark as paid"
                    title="Mark as paid"
                  >
                    <ActionIcon icon={EuroIcon} />
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  {onEnterEdit ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      className={classActionStyles.edit}
                      onClick={onEnterEdit}
                      aria-label="Edit"
                      title="Edit"
                    >
                      <ActionIcon icon={PencilIcon} />
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon-sm"
                    onClick={handleDelete}
                    aria-label="Delete"
                    title="Delete"
                  >
                    <ActionIcon icon={Trash2Icon} />
                  </Button>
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
                    onValueChange={(value) =>
                      setForm((current) => ({
                        ...current,
                        instructorId: value ?? "",
                      }))
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select instructor" />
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
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manual">Manual</SelectItem>
                      <SelectItem value="automatic">Automatic</SelectItem>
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
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="nachfahrt">Nachfahrt</SelectItem>
                      <SelectItem value="autobahnfahrt">
                        Autobahnfahrt
                      </SelectItem>
                      <SelectItem value="uberlandfahrt">
                        Überlandfahrt
                      </SelectItem>
                      <SelectItem value="fahruebungsstunde">
                        Fahrübungstunde
                      </SelectItem>
                      <SelectItem value="pruefung">Prüfung</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {isEditMode ? (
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
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="scheduled">Scheduled</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="paid-switch">Paid</Label>
                    <div className="flex items-center">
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
              ) : null}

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

              <div className="flex items-center gap-2">
                <Label className="shrink-0">Color</Label>
                <span
                  className="size-6 shrink-0 rounded-full ring-2 ring-border ring-offset-2 ring-offset-background"
                  style={{
                    backgroundColor:
                      selectedInstructor?.defaultColor ?? "#d4d4d8",
                  }}
                  aria-label={
                    selectedInstructor
                      ? `Instructor color ${selectedInstructor.defaultColor}`
                      : "Instructor color"
                  }
                />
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
                <Button type="submit">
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
