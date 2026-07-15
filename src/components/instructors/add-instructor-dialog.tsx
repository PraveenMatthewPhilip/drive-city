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
import { useTranslation } from "@/lib/i18n"
import { useFormat } from "@/lib/hooks/use-format"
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
  const { t } = useTranslation()
  const { formatStatus } = useFormat()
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
        {t("instructors.addInstructor")}
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{t("instructors.addInstructor")}</DialogTitle>
            <DialogDescription />
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="instructor-first-name">{t("instructors.firstName")}</Label>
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
              <Label htmlFor="instructor-last-name">{t("instructors.lastName")}</Label>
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
              <Label htmlFor="instructor-login-id">{t("instructors.loginId")}</Label>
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
              <Label htmlFor="instructor-password">{t("instructors.password")}</Label>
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
              <Label>{t("profile.photo")}</Label>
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
                  {t("profile.upload")}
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
                      {t("profile.removePhoto")}
                    </button>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="grid gap-2">
              <Label>{t("instructors.status")}</Label>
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
                  <SelectItem value="active">{formatStatus("active")}</SelectItem>
                  <SelectItem value="passed">{formatStatus("passed")}</SelectItem>
                  <SelectItem value="inactive">{formatStatus("inactive")}</SelectItem>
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
            <Button type="submit">{t("instructors.addInstructor")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
