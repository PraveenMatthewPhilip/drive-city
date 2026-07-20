import { useState } from "react"

import { InstructorColorPicker } from "@/components/instructors/instructor-color-picker"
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
import { useTranslation } from "@/lib/i18n"
import { useFormat } from "@/lib/hooks/use-format"
import {
  POPULAR_INSTRUCTOR_COLORS,
  type InstructorColorSource,
} from "@/lib/instructor-colors"
import type {
  AccountType,
  Admin,
  Instructor,
  PersonStatus,
} from "@/types/people"
import { PlusIcon } from "lucide-react"

type AddAccountDialogProps = {
  onAddInstructor: (instructor: Instructor) => void
  onAddAdmin: (admin: Admin) => void
}

type AccountForm = {
  accountType: AccountType
  firstName: string
  lastName: string
  status: PersonStatus
  defaultColor: string
  colorSource: InstructorColorSource
  loginId: string
  password: string
  photoUrl?: string
}

const emptyForm: AccountForm = {
  accountType: "instructor",
  firstName: "",
  lastName: "",
  status: "active",
  defaultColor: POPULAR_INSTRUCTOR_COLORS[0],
  colorSource: "preset",
  loginId: "",
  password: "",
}

export function AddAccountDialog({
  onAddInstructor,
  onAddAdmin,
}: AddAccountDialogProps) {
  const { t } = useTranslation()
  const { formatStatus } = useFormat()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<AccountForm>(emptyForm)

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

    const id = crypto.randomUUID()
    const base = {
      id,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      status: form.status,
      loginId: form.loginId.trim(),
      password: form.password,
    }

    if (form.accountType === "instructor") {
      onAddInstructor({
        ...base,
        defaultColor: form.defaultColor,
        ...(form.photoUrl && { photoUrl: form.photoUrl }),
      })
    } else {
      onAddAdmin(base)
    }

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
        {t("accounts.addAccount")}
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{t("accounts.addAccount")}</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>{t("profile.accountType")}</Label>
              <Select
                value={form.accountType}
                onValueChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    accountType: value as AccountType,
                  }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Account Type">
                    {form.accountType === "instructor" ? "Instructor" : form.accountType === "admin" ? "Admin" : ""}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="instructor">Instructor</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="account-first-name">{t("accounts.firstName")}</Label>
              <Input
                id="account-first-name"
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
              <Label htmlFor="account-last-name">{t("accounts.lastName")}</Label>
              <Input
                id="account-last-name"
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
              <Label htmlFor="account-login-id">{t("accounts.loginId")}</Label>
              <Input
                id="account-login-id"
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
              <Label htmlFor="account-password">{t("accounts.password")}</Label>
              <Input
                id="account-password"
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
              <Label>{t("accounts.status")}</Label>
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

            {form.accountType === "instructor" ? (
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
            ) : null}
          </div>

          <DialogFooter className="pt-2">
            <Button type="submit">{t("accounts.addAccount")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
