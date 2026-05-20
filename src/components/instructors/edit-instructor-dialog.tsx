import { useEffect, useState } from "react"

import { InstructorColorPicker } from "@/components/instructors/instructor-color-picker"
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
import {
  isPopularInstructorColor,
  type InstructorColorSource,
} from "@/lib/instructor-colors"
import type { Instructor, PersonStatus } from "@/types/people"

type EditInstructorDialogProps = {
  instructor: Instructor
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (instructor: Instructor) => void
}

type InstructorForm = {
  firstName: string
  lastName: string
  status: PersonStatus
  defaultColor: string
  colorSource: InstructorColorSource
  loginId: string
  password: string
}

function formFromInstructor(instructor: Instructor): InstructorForm {
  return {
    firstName: instructor.firstName,
    lastName: instructor.lastName,
    status: instructor.status,
    defaultColor: instructor.defaultColor,
    colorSource: isPopularInstructorColor(instructor.defaultColor)
      ? "preset"
      : "custom",
    loginId: instructor.loginId,
    password: instructor.password,
  }
}

export function EditInstructorDialog({
  instructor,
  open,
  onOpenChange,
  onSave,
}: EditInstructorDialogProps) {
  const [form, setForm] = useState<InstructorForm>(() =>
    formFromInstructor(instructor),
  )

  useEffect(() => {
    if (open) {
      setForm(formFromInstructor(instructor))
    }
  }, [instructor, open])

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()

    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.loginId.trim() ||
      !form.password.trim()
    ) {
      return
    }

    onSave({
      ...instructor,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      status: form.status,
      defaultColor: form.defaultColor,
      loginId: form.loginId.trim(),
      password: form.password,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Instructor</DialogTitle>
            <DialogDescription>
              Update the instructor details below.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label htmlFor="edit-instructor-first-name">First name</Label>
              <Input
                id="edit-instructor-first-name"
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
              <Label htmlFor="edit-instructor-last-name">Last name</Label>
              <Input
                id="edit-instructor-last-name"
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
              <Label htmlFor="edit-instructor-login-id">Login ID</Label>
              <Input
                id="edit-instructor-login-id"
                value={form.loginId}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    loginId: event.target.value,
                  }))
                }
                autoComplete="off"
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-instructor-password">Password</Label>
              <Input
                id="edit-instructor-password"
                type="password"
                value={form.password}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    password: event.target.value,
                  }))
                }
                autoComplete="new-password"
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

            <InstructorColorPicker
              color={form.defaultColor}
              colorSource={form.colorSource}
              onChange={(defaultColor, colorSource) =>
                setForm((current) => ({
                  ...current,
                  defaultColor,
                  colorSource,
                }))
              }
            />
          </div>

          <DialogFooter className="pt-2">
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
