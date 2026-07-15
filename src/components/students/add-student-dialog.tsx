import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { PlusIcon } from "lucide-react"

type AddStudentDialogProps = {
  instructors: Instructor[]
  licenseTypes: LicenseTypeOption[]
  onAdd: (student: Student) => void
}

const createEmptyForm = (licenseTypes: LicenseTypeOption[]) => ({
  firstName: "",
  lastName: "",
  status: "active" as PersonStatus,
  registrationType: "new" as RegistrationType,
  licenseType: licenseTypes[0]?.id ?? "",
  defaultInstructorId: "",
})

export function AddStudentDialog({
  instructors,
  licenseTypes,
  onAdd,
}: AddStudentDialogProps) {
  const { formatRegistrationType, formatStatus } = useFormat()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(() => createEmptyForm(licenseTypes))

  const resetForm = () => setForm(createEmptyForm(licenseTypes))

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()

    if (!form.firstName.trim() || !form.lastName.trim() || !form.licenseType) {
      return
    }

    onAdd({
      id: crypto.randomUUID(),
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      status: form.status,
      registeredDate: new Date().toISOString().slice(0, 10),
      registrationType: form.registrationType,
      licenseType: form.licenseType,
      defaultInstructorId: form.defaultInstructorId || null,
    })

    resetForm()
    setOpen(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen)
        if (!nextOpen) {
          resetForm()
        }
      }}
    >
      <DialogTrigger render={<Button />}>
        <PlusIcon />
        Add student
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Add Student</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="student-first-name">First name</Label>
              <Input
                id="student-first-name"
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
              <Label htmlFor="student-last-name">Last name</Label>
              <Input
                id="student-last-name"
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
                  <SelectValue placeholder="Select status">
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
              <Label>Registration type</Label>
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
                  <SelectValue placeholder="Select registration type">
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
              <Label>License type</Label>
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
                  <SelectValue placeholder="Select license type">
                    {licenseTypes.find((licenseType) => licenseType.id === form.licenseType)?.label}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {licenseTypes.map((licenseType) => (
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
                  <SelectValue placeholder="Select instructor">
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
            <Button type="submit">Add Student</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
