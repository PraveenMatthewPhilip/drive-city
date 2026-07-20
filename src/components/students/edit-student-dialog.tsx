import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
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
import { useFormat } from "@/lib/hooks/use-format"
import type {
  Instructor,
  LicenseTypeOption,
  PersonStatus,
  RegistrationType,
  Student,
} from "@/types/people"

type EditStudentDialogProps = {
  student: Student
  instructors: Instructor[]
  licenseTypes: LicenseTypeOption[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (student: Student) => void
}

type StudentForm = {
  firstName: string
  lastName: string
  status: PersonStatus
  registrationType: RegistrationType
  licenseType: string
  defaultInstructorId: string
  registeredDate: string
}

function formFromStudent(student: Student): StudentForm {
  return {
    firstName: student.firstName,
    lastName: student.lastName,
    status: student.status,
    registrationType: student.registrationType,
    licenseType: student.licenseType,
    defaultInstructorId: student.defaultInstructorId ?? "",
    registeredDate: student.registeredDate,
  }
}

export function EditStudentDialog({
  student,
  instructors,
  licenseTypes,
  open,
  onOpenChange,
  onSave,
}: EditStudentDialogProps) {
  const { formatRegistrationType, formatStatus } = useFormat()
  const [form, setForm] = useState<StudentForm>(() => formFromStudent(student))
  const selectableLicenseTypes = licenseTypes.some(
    (licenseType) => licenseType.id === form.licenseType
  )
    ? licenseTypes
    : [...licenseTypes, { id: form.licenseType, label: form.licenseType }]

  useEffect(() => {
    if (open) {
      setForm(formFromStudent(student))
    }
  }, [student, open])

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()

    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.registeredDate.trim() ||
      !form.licenseType
    ) {
      return
    }

    onSave({
      ...student,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      status: form.status,
      registrationType: form.registrationType,
      licenseType: form.licenseType,
      defaultInstructorId: form.defaultInstructorId || null,
      registeredDate: form.registeredDate,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} modal={false}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Student</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-student-first-name">First Name</Label>
              <Input
                id="edit-student-first-name"
                value={form.firstName}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    firstName: event.target.value,
                  }))
                }
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-student-last-name">Last Name</Label>
              <Input
                id="edit-student-last-name"
                value={form.lastName}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    lastName: event.target.value,
                  }))
                }
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-student-registered-date">
                Registered Date
              </Label>
              <Input
                id="edit-student-registered-date"
                type="date"
                value={form.registeredDate}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    registeredDate: event.target.value,
                  }))
                }
                required
              />
            </div>

            <div className="grid gap-2">
              <Label>Status</Label>
              <Select
                value={form.status}
                onValueChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    status: value as PersonStatus,
                  }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Status">
                    {form.status && formatStatus(form.status)}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">{formatStatus("active")}</SelectItem>
                  <SelectItem value="passed">{formatStatus("passed")}</SelectItem>
                  <SelectItem value="inactive">{formatStatus("inactive")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label>Registration Type</Label>
              <Select
                value={form.registrationType}
                onValueChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    registrationType: value as RegistrationType,
                  }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Registration Type">
                    {form.registrationType && formatRegistrationType(form.registrationType)}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">{formatRegistrationType("new")}</SelectItem>
                  <SelectItem value="conversion">{formatRegistrationType("conversion")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label>License Type</Label>
              <Select
                value={form.licenseType}
                onValueChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    licenseType: value ?? "",
                  }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select License Type">
                    {selectableLicenseTypes.find(
                      (licenseType) => licenseType.id === form.licenseType
                    )?.label}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {selectableLicenseTypes.map((licenseType) => (
                    <SelectItem key={licenseType.id} value={licenseType.id}>
                      {licenseType.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label>Instructor</Label>
              <Select
                value={form.defaultInstructorId}
                onValueChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    defaultInstructorId: value ?? "",
                  }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Instructor">
                    {form.defaultInstructorId
                      ? instructors.find((i) => i.id === form.defaultInstructorId)
                          ?.firstName +
                        " " +
                        instructors.find((i) => i.id === form.defaultInstructorId)
                          ?.lastName
                      : ""}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  {instructors.map((instructor) => (
                    <SelectItem key={instructor.id} value={instructor.id}>
                      {instructor.firstName} {instructor.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
