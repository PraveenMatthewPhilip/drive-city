import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import type {
  Instructor,
  PersonStatus,
  RegistrationType,
  Student,
} from "@/types/people"
import { PlusIcon } from "lucide-react"

type AddStudentDialogProps = {
  instructors: Instructor[]
  onAdd: (student: Student) => void
}

const emptyForm = {
  firstName: "",
  lastName: "",
  status: "active" as PersonStatus,
  registrationType: "new" as RegistrationType,
  defaultInstructorId: "",
}

export function AddStudentDialog({ instructors, onAdd }: AddStudentDialogProps) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)

  const resetForm = () => setForm(emptyForm)

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()

    if (!form.firstName.trim() || !form.lastName.trim()) {
      return
    }

    onAdd({
      id: crypto.randomUUID(),
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      status: form.status,
      registeredDate: new Date().toISOString().slice(0, 10),
      registrationType: form.registrationType,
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
        Add Student
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Add Student</DialogTitle>
            <DialogDescription>
              Enter the student details below. They will be registered with
              today&apos;s date.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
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
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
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
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="conversion">Conversion</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label>Default instructor</Label>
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
                  <SelectValue placeholder="Select instructor" />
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
