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
import type { Admin, PersonStatus } from "@/types/people"

type EditAdminDialogProps = {
  admin: Admin
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (admin: Admin) => void
}

type AdminForm = {
  firstName: string
  lastName: string
  status: PersonStatus
  loginId: string
  password: string
}

function formFromAdmin(admin: Admin): AdminForm {
  return {
    firstName: admin.firstName,
    lastName: admin.lastName,
    status: admin.status,
    loginId: admin.loginId,
    password: admin.password,
  }
}

export function EditAdminDialog({
  admin,
  open,
  onOpenChange,
  onSave,
}: EditAdminDialogProps) {
  const { formatStatus } = useFormat()
  const [form, setForm] = useState<AdminForm>(() => formFromAdmin(admin))

  useEffect(() => {
    if (open) {
      setForm(formFromAdmin(admin))
    }
  }, [admin, open])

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
      ...admin,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      status: form.status,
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
            <DialogTitle>Edit Admin</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-admin-first-name">First name</Label>
              <Input
                id="edit-admin-first-name"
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
              <Label htmlFor="edit-admin-last-name">Last name</Label>
              <Input
                id="edit-admin-last-name"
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
              <Label htmlFor="edit-admin-login-id">Login ID</Label>
              <Input
                id="edit-admin-login-id"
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
              <Label htmlFor="edit-admin-password">Password</Label>
              <Input
                id="edit-admin-password"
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
          </div>

          <DialogFooter className="pt-2">
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
