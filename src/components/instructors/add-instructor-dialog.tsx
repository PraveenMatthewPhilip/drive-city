import { useState, useRef } from "react"

import { InstructorColorPicker } from "@/components/instructors/instructor-color-picker"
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
import {
  POPULAR_INSTRUCTOR_COLORS,
  type InstructorColorSource,
} from "@/lib/instructor-colors"
import type { Instructor, PersonStatus } from "@/types/people"
import { PlusIcon, Image as ImageIcon } from "lucide-react"

type AddInstructorDialogProps = {
  onAdd: (instructor: Instructor) => void
}

type InstructorForm = {
  firstName: string
  lastName: string
  status: PersonStatus
  defaultColor: string
  colorSource: InstructorColorSource
  loginId: string
  password: string
  photoUrl?: string
}

const emptyForm: InstructorForm = {
  firstName: "",
  lastName: "",
  status: "active",
  defaultColor: POPULAR_INSTRUCTOR_COLORS[0],
  colorSource: "preset",
  loginId: "",
  password: "",
}

export function AddInstructorDialog({ onAdd }: AddInstructorDialogProps) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<InstructorForm>(emptyForm)

  const resetForm = () => setForm(emptyForm)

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

    onAdd({
      id: crypto.randomUUID(),
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      status: form.status,
      defaultColor: form.defaultColor,
      loginId: form.loginId.trim(),
      password: form.password,
      ...(form.photoUrl && { photoUrl: form.photoUrl }),
    })

    resetForm()
    setOpen(false)
  }

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string
        setForm((current) => ({
          ...current,
          photoUrl: dataUrl,
        }))
      }
      reader.readAsDataURL(file)
    }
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
        Add Instructor
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Add Instructor</DialogTitle>
            <DialogDescription>
              Enter the instructor details below.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="instructor-first-name">First name</Label>
              <Input
                id="instructor-first-name"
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
              <Label htmlFor="instructor-last-name">Last name</Label>
              <Input
                id="instructor-last-name"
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
              <Label htmlFor="instructor-login-id">Login ID</Label>
              <Input
                id="instructor-login-id"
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
              <Label htmlFor="instructor-password">Password</Label>
              <Input
                id="instructor-password"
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
              <Label>Profile Picture (optional)</Label>
              <div className="flex items-center gap-3">
                <input
                  id="instructor-photo"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  ref={useRef<HTMLInputElement | null>(null)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    const input = (e.currentTarget.parentElement as HTMLElement)?.querySelector('#instructor-photo') as HTMLInputElement | null
                    input?.click()
                  }}
                  className="inline-flex items-center gap-2 rounded-4xl border px-3 py-1 text-sm"
                >
                  <ImageIcon className="size-4" />
                  Upload
                </button>
                {form.photoUrl ? (
                  <div className="flex items-center gap-2">
                    <img
                      src={form.photoUrl}
                      alt="Preview"
                      className="h-12 w-12 rounded-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((current) => ({
                          ...current,
                          photoUrl: undefined,
                        }))
                      }
                      className="text-xs text-foreground/60 hover:text-foreground"
                    >
                      Remove
                    </button>
                  </div>
                ) : null}
              </div>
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
                  <SelectItem value="passed">Passed</SelectItem>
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
            <Button type="submit">Add Instructor</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
