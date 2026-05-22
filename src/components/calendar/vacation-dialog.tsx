import { useEffect, useState } from "react"

import { VacationDetailsPanel } from "@/components/calendar/vacation-details-panel"
import { Button } from "@/components/ui/button"
import { DateRangePicker } from "@/components/ui/date-range-picker"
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
import { cn } from "@/lib/utils"
import {
  CALENDAR_END_HOUR,
  CALENDAR_START_HOUR,
  formatHourValue,
} from "@/lib/calendar"
import type { InstructorVacation } from "@/types/classes"
import type { Instructor } from "@/types/people"
import { PencilIcon, Trash2Icon } from "lucide-react"

export type VacationDraft = {
  startDate: string
  endDate: string
}

type VacationDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: "create" | "view" | "edit"
  canEdit?: boolean
  instructors: Instructor[]
  lockedInstructorId?: string | null
  vacation?: InstructorVacation | null
  initialDraft?: VacationDraft
  onEnterEdit?: () => void
  onCancelEdit?: () => void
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

const defaultAllDayStart = formatHourValue({ hour: CALENDAR_START_HOUR, minute: 0 })
const defaultAllDayEnd = formatHourValue({ hour: CALENDAR_END_HOUR, minute: 0 })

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

export function VacationDialog({
  open,
  onOpenChange,
  mode,
  canEdit = true,
  instructors,
  lockedInstructorId = null,
  vacation,
  initialDraft,
  onEnterEdit,
  onCancelEdit,
  onCreate,
  onUpdate,
  onDelete,
}: VacationDialogProps) {
  const [form, setForm] = useState<VacationForm>(() =>
    initialDraft
      ? createEmptyForm(initialDraft)
      : createEmptyForm({ startDate: "", endDate: "" })
  )

  const selectedInstructor = instructors.find(
    (instructor) => instructor.id === form.instructorId
  )
  const viewInstructor = vacation
    ? instructors.find((instructor) => instructor.id === vacation.instructorId)
    : undefined
  const isViewMode = mode === "view"
  const isEditMode = mode === "edit"

  useEffect(() => {
    if (!open) {
      return
    }

    if ((mode === "view" || mode === "edit") && vacation) {
      setForm(formFromVacation(vacation))
      return
    }

    if (initialDraft) {
      setForm(createEmptyForm(initialDraft, lockedInstructorId ?? ""))
    }
  }, [open, mode, vacation, initialDraft, lockedInstructorId])

  const handleDateRangeChange = (range: {
    startDate: string
    endDate: string
  }) => {
    setForm((current) => ({
      ...current,
      startDate: range.startDate,
      endDate: range.endDate,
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

    if (isEditMode && vacation) {
      onUpdate({ ...payload, id: vacation.id })
    } else {
      onCreate(payload)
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("sm:max-w-lg", open && "px-8")}>
        {isViewMode && vacation ? (
          <>
            <DialogHeader>
              <DialogTitle>Vacation details</DialogTitle>
              <DialogDescription>Scheduled time off overview</DialogDescription>
            </DialogHeader>

            <VacationDetailsPanel
              vacation={vacation}
              instructor={viewInstructor}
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
              {canEdit && onEnterEdit ? (
                <Button type="button" onClick={onEnterEdit}>
                  <PencilIcon />
                  Edit vacation
                </Button>
              ) : null}
            </DialogFooter>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>
                {isEditMode ? "Edit vacation" : "Add vacation"}
              </DialogTitle>
              <DialogDescription />
            </DialogHeader>

            <div className="grid max-h-[70vh] gap-4 overflow-y-auto py-4">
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
                <Label htmlFor="vacation-date-range">Date range</Label>
                <DateRangePicker
                  id="vacation-date-range"
                  startDate={form.startDate}
                  endDate={form.endDate}
                  onChange={handleDateRangeChange}
                  placeholder="Select vacation dates"
                />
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
                  placeholder="Notes"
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
                  Delete vacation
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
                  {isEditMode ? "Save changes" : "Add vacation"}
                </Button>
              </div>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
