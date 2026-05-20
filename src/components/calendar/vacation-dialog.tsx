import { useEffect, useLayoutEffect, useState } from "react"

import { DetailField } from "@/components/detail-section"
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
import {
  CALENDAR_END_HOUR,
  CALENDAR_START_HOUR,
  formatHourValue,
} from "@/lib/calendar"
import { formatDate, formatTimeRange } from "@/lib/format"
import type { InstructorVacation } from "@/types/classes"
import type { Instructor } from "@/types/people"

export type VacationDraft = {
  startDate: string
  endDate: string
}

type VacationDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: "create" | "view"
  canEdit?: boolean
  instructors: Instructor[]
  lockedInstructorId?: string | null
  vacation?: InstructorVacation | null
  initialDraft?: VacationDraft
  onCreate: (vacation: Omit<InstructorVacation, "id">) => void
  onUpdate: (vacation: InstructorVacation) => void
  onDelete: (vacationId: string) => void
}

type VacationForm = {
  instructorId: string
  startDate: string
  endDate: string
  allDay: boolean
  startTime: string
  endTime: string
  notes: string
}

const defaultAllDayStart = formatHourValue(CALENDAR_START_HOUR)
const defaultAllDayEnd = formatHourValue(CALENDAR_END_HOUR)

function createEmptyForm(
  initialDraft: VacationDraft,
  instructorId = ""
): VacationForm {
  return {
    instructorId,
    startDate: initialDraft.startDate,
    endDate: initialDraft.endDate,
    allDay: true,
    startTime: defaultAllDayStart,
    endTime: defaultAllDayEnd,
    notes: "",
  }
}

function formFromVacation(vacation: InstructorVacation): VacationForm {
  const allDay =
    vacation.startTime === defaultAllDayStart &&
    vacation.endTime === defaultAllDayEnd

  return {
    instructorId: vacation.instructorId,
    startDate: vacation.startDate,
    endDate: vacation.endDate,
    allDay,
    startTime: vacation.startTime,
    endTime: vacation.endTime,
    notes: vacation.notes,
  }
}

function isVacationAllDay(vacation: InstructorVacation) {
  return (
    vacation.startTime === defaultAllDayStart &&
    vacation.endTime === defaultAllDayEnd
  )
}

export function VacationDialog({
  open,
  onOpenChange,
  mode,
  canEdit = true,
  instructors,
  lockedInstructorId = null,
  vacation,
  initialDraft,
  onCreate,
  onUpdate,
  onDelete,
}: VacationDialogProps) {
  const [form, setForm] = useState<VacationForm>(() =>
    initialDraft
      ? createEmptyForm(initialDraft)
      : createEmptyForm({ startDate: "", endDate: "" })
  )
  const [isEditing, setIsEditing] = useState(false)

  const selectedInstructor = instructors.find(
    (instructor) => instructor.id === form.instructorId
  )
  const showReadonlyDetails = mode === "view" && !isEditing
  const showForm = mode === "create" || (mode === "view" && isEditing)

  useLayoutEffect(() => {
    if (open && mode === "view") {
      setIsEditing(false)
    }
  }, [open, mode, vacation?.id])

  useEffect(() => {
    if (!open) {
      setIsEditing(false)
      return
    }

    if (mode === "view" && vacation) {
      setForm(formFromVacation(vacation))
      setIsEditing(false)
      return
    }

    if (initialDraft) {
      setForm(createEmptyForm(initialDraft, lockedInstructorId ?? ""))
    }
  }, [open, mode, vacation, initialDraft, lockedInstructorId])

  const handleStartDateChange = (startDate: string) => {
    setForm((current) => ({
      ...current,
      startDate,
      endDate:
        !current.endDate || current.endDate < startDate
          ? startDate
          : current.endDate,
    }))
  }

  const handleAllDayChange = (allDay: boolean) => {
    setForm((current) => ({
      ...current,
      allDay,
      startTime: allDay ? defaultAllDayStart : "09:00",
      endTime: allDay ? defaultAllDayEnd : "17:00",
    }))
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()

    if (!form.instructorId || !form.startDate || !form.endDate) {
      return
    }

    const payload = {
      instructorId: lockedInstructorId ?? form.instructorId,
      startDate: form.startDate,
      endDate: form.endDate,
      startTime: form.allDay ? defaultAllDayStart : form.startTime,
      endTime: form.allDay ? defaultAllDayEnd : form.endTime,
      notes: form.notes.trim(),
    }

    if (mode === "view" && vacation) {
      onUpdate({ ...payload, id: vacation.id })
    } else {
      onCreate(payload)
    }

    onOpenChange(false)
  }

  const handleCancelEdit = () => {
    if (mode === "view" && vacation) {
      setForm(formFromVacation(vacation))
      setIsEditing(false)
      return
    }

    onOpenChange(false)
  }

  const handleDelete = () => {
    if (!vacation) {
      return
    }

    if (
      !window.confirm("Delete this vacation? This action cannot be undone.")
    ) {
      return
    }

    onDelete(vacation.id)
    onOpenChange(false)
  }

  const dialogTitle = showReadonlyDetails
    ? "Vacation details"
    : mode === "view" && isEditing
      ? "Edit vacation"
      : "Add vacation"

  const dialogDescription = showReadonlyDetails
    ? "Review the scheduled vacation details."
    : mode === "view" && isEditing
      ? "Update the vacation details below."
      : "Block time off on the calendar for an instructor."

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{dialogTitle}</DialogTitle>
            <DialogDescription>{dialogDescription}</DialogDescription>
          </DialogHeader>

          {showReadonlyDetails && vacation ? (
            <dl className="grid max-h-[70vh] gap-4 overflow-y-auto py-2 sm:grid-cols-2">
              <DetailField
                label="Instructor"
                value={
                  selectedInstructor
                    ? `${selectedInstructor.firstName} ${selectedInstructor.lastName}`
                    : "—"
                }
              />
              <DetailField
                label="Start date"
                value={formatDate(vacation.startDate)}
              />
              <DetailField
                label="End date"
                value={formatDate(vacation.endDate)}
              />
              <DetailField
                label="Time"
                value={
                  isVacationAllDay(vacation)
                    ? "All day"
                    : formatTimeRange(vacation.startTime, vacation.endTime)
                }
              />
              <DetailField
                label="Notes"
                value={vacation.notes.trim() || "—"}
              />
            </dl>
          ) : null}

          {showForm ? (
            <div className="grid max-h-[70vh] gap-4 overflow-y-auto py-2">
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

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="vacation-start-date">Start date</Label>
                  <Input
                    id="vacation-start-date"
                    type="date"
                    value={form.startDate}
                    onChange={(event) =>
                      handleStartDateChange(event.target.value)
                    }
                    required
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="vacation-end-date">End date</Label>
                  <Input
                    id="vacation-end-date"
                    type="date"
                    value={form.endDate}
                    min={form.startDate}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        endDate: event.target.value,
                      }))
                    }
                    required
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.allDay}
                  onChange={(event) => handleAllDayChange(event.target.checked)}
                  className="size-4 rounded border-input"
                />
                All day (within calendar hours)
              </label>

              {!form.allDay ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="vacation-start-time">Start time</Label>
                    <Input
                      id="vacation-start-time"
                      type="time"
                      value={form.startTime}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          startTime: event.target.value,
                        }))
                      }
                      required
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="vacation-end-time">End time</Label>
                    <Input
                      id="vacation-end-time"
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
              ) : null}

              <div className="grid gap-2">
                <Label htmlFor="vacation-notes">Notes</Label>
                <Textarea
                  id="vacation-notes"
                  value={form.notes}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      notes: event.target.value,
                    }))
                  }
                  placeholder="Optional notes for this vacation..."
                  rows={3}
                />
              </div>
            </div>
          ) : null}

          <DialogFooter className="pt-2 sm:justify-between">
            {showReadonlyDetails ? (
              <>
                <span />
                {canEdit ? (
                  <Button type="button" onClick={() => setIsEditing(true)}>
                    Edit
                  </Button>
                ) : null}
              </>
            ) : (
              <>
                {mode === "view" && isEditing && canEdit ? (
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={handleDelete}
                  >
                    Delete vacation
                  </Button>
                ) : (
                  <span />
                )}
                <div className="flex gap-2">
                  {mode === "view" && isEditing ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCancelEdit}
                    >
                      Cancel
                    </Button>
                  ) : null}
                  <Button type="submit">
                    {mode === "view" && isEditing
                      ? "Save changes"
                      : "Add vacation"}
                  </Button>
                </div>
              </>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
