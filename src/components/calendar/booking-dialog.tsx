import { useEffect, useState } from "react"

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
import { PencilIcon, Trash2Icon } from "lucide-react"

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
    classType: "driving-hour",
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
    initialDraft
      ? createEmptyForm(initialDraft)
      : createEmptyForm({
          date: "",
          startTime: "09:00",
          endTime: "10:30",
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

  useEffect(() => {
    if (!open) {
      return
    }

    if ((mode === "view" || mode === "edit") && booking) {
      setForm(formFromBooking(booking))
      return
    }

    if (duplicateFrom) {
      const duplicateForm = createDuplicateBookingForm(duplicateFrom)
      setForm(
        lockedInstructorId
          ? { ...duplicateForm, instructorId: lockedInstructorId, paid: false }
          : { ...duplicateForm, paid: false }
      )
      return
    }

    if (initialDraft) {
      setForm(createEmptyForm(initialDraft, lockedInstructorId ?? ""))
    }
  }, [open, mode, booking, duplicateFrom, initialDraft, lockedInstructorId])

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
      <DialogContent className="sm:max-w-lg">
        {isViewMode && booking ? (
          <>
            <DialogHeader>
              <DialogTitle>Class details</DialogTitle>
              <DialogDescription>
                Scheduled lesson overview
              </DialogDescription>
            </DialogHeader>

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

            <DialogFooter className="flex-col gap-2 pt-2 sm:flex-row sm:justify-between">
              {canEdit ? (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleDelete}
                >
                  <Trash2Icon />
                  Delete
                </Button>
              ) : (
                <span />
              )}
              {canEdit ? (
                <div className="flex flex-wrap justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleMarkCompleted}
                    disabled={booking.status === "completed"}
                  >
                    Completed
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleMarkPaid}
                    disabled={booking.paid}
                  >
                    Paid
                  </Button>
                  {onEnterEdit ? (
                    <Button type="button" onClick={onEnterEdit}>
                      <PencilIcon />
                      Edit class
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </DialogFooter>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <DialogHeader>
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

            <div className="grid max-h-[70vh] gap-4 overflow-y-auto py-2">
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

              <div className="grid gap-2">
                <Label>Color</Label>
                <div className="flex h-9 items-center rounded-4xl border border-input bg-input/30 px-3">
                  <span
                    className="size-4 shrink-0 rounded-full ring-1 ring-border"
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
                      <SelectItem value="driving-hour">Driving hour</SelectItem>
                      <SelectItem value="exam">Exam</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {isEditMode ? (
                <>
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

                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.paid}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          paid: event.target.checked,
                        }))
                      }
                      className="size-4 rounded border-input"
                    />
                    Paid
                  </label>
                </>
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
            </div>

            <DialogFooter className="pt-2 sm:justify-between">
              {isEditMode && canEdit ? (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleDelete}
                >
                  Delete class
                </Button>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                {isEditMode && onCancelEdit ? (
                  <Button type="button" variant="outline" onClick={onCancelEdit}>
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
