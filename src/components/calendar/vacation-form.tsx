import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { DateRangePicker } from "@/components/ui/date-range-picker"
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
import { useTranslation } from "@/lib/i18n"
import type { InstructorVacation } from "@/types/classes"
import type { Instructor } from "@/types/people"

export type VacationDraft = {
  startDate: string
  endDate: string
}

type VacationFormProps = {
  mode: "create" | "view" | "edit"
  instructors: Instructor[]
  lockedInstructorId?: string | null
  vacation?: InstructorVacation | null
  initialDraft?: VacationDraft
  onCreate: (vacation: Omit<InstructorVacation, "id">) => void
  onUpdate: (vacation: InstructorVacation) => void
  onDelete?: (vacationId: string) => void
  onCancel?: () => void
  submitLabel?: string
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

export function VacationForm({
  mode,
  instructors,
  lockedInstructorId = null,
  vacation,
  initialDraft,
  onCreate,
  onUpdate,
  onDelete,
  onCancel,
  submitLabel,
}: VacationFormProps) {
  const { t } = useTranslation()
  const [form, setForm] = useState<VacationForm>(() =>
    initialDraft
      ? createEmptyForm(initialDraft)
      : createEmptyForm({ startDate: "", endDate: "" })
  )

  const selectedInstructor = instructors.find(
    (instructor) => instructor.id === form.instructorId
  )
  const isEditMode = mode === "edit"

  useEffect(() => {
    if ((mode === "view" || mode === "edit") && vacation) {
      setForm(formFromVacation(vacation))
      return
    }

    if (initialDraft) {
      setForm(createEmptyForm(initialDraft, lockedInstructorId ?? ""))
    }
  }, [mode, vacation, initialDraft, lockedInstructorId])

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
  }

  const handleDelete = () => {
    if (!vacation || !onDelete) {
      return
    }

    if (!window.confirm(t("vacation.deleteConfirm"))) {
      return
    }

    onDelete(vacation.id)
  }

  return (
    <form onSubmit={handleSubmit} className="grid min-h-0 flex-1 gap-4 overflow-y-auto py-4">
      <div className="grid gap-2">
        <Label>{t("vacation.instructor")}</Label>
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

      <div className="grid gap-2">
        <Label htmlFor="vacation-date-range">{t("vacation.startDate")}</Label>
        <DateRangePicker
          id="vacation-date-range"
          startDate={form.startDate}
          endDate={form.endDate}
          onChange={handleDateRangeChange}
          placeholder={t("vacation.selectDates")}
        />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.allDay}
          onChange={(event) => handleAllDayChange(event.target.checked)}
          className="size-4 rounded border-input"
        />
        {t("vacation.allDay")}
      </label>

      {!form.allDay ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="vacation-start-time">{t("vacation.startTime")}</Label>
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
            <Label htmlFor="vacation-end-time">{t("vacation.endTime")}</Label>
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
        <Label htmlFor="vacation-notes">{t("vacation.notes")}</Label>
        <Textarea
          id="vacation-notes"
          value={form.notes}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              notes: event.target.value,
            }))
          }
          placeholder={t("vacation.notes")}
          rows={3}
        />
      </div>

      <div className="flex items-center justify-between gap-2 pt-2">
        {isEditMode && onDelete ? (
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
          >
            {t("common.delete")}
          </Button>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          {onCancel ? (
            <Button type="button" variant="outline" onClick={onCancel}>
              {t("common.cancel")}
            </Button>
          ) : null}
          <Button type="submit">
            {submitLabel || (isEditMode ? t("common.save") : t("vacation.newVacation"))}
          </Button>
        </div>
      </div>
    </form>
  )
}
