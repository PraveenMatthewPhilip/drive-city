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
import { DetailPageHeader } from "@/components/detail-page-header"
import { DetailField, DetailSection } from "@/components/detail-section"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { StatusBadge } from "@/components/status-badge"
import { Image as ImageIcon, XIcon } from "lucide-react"
import { useTranslation } from "@/lib/i18n"
import type { AuthSession } from "@/lib/auth"

type MyProfileViewProps = {
  session: AuthSession
  onBack: () => void
  onUpdatePassword?: (oldPassword: string, newPassword: string) => void
  onUpdatePhoto?: (photoUrl: string) => void
}

export function MyProfileView({ session, onBack, onUpdatePassword, onUpdatePhoto }: MyProfileViewProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(session.photoUrl)

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()

    if (newPassword !== confirmPassword) {
      alert("New passwords do not match")
      return
    }

    if (newPassword.length < 6) {
      alert("Password must be at least 6 characters")
      return
    }

    onUpdatePassword?.("", newPassword)
    setOpen(false)
    setNewPassword("")
    setConfirmPassword("")
  }

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string
        setPhotoUrl(dataUrl)
        onUpdatePhoto?.(dataUrl)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="space-y-8">
      <DetailPageHeader
        title={t("profile.title")}
        description=""
        onBack={onBack}
      />

      <DetailSection>
        <DetailField label={t("students.firstName")} value={session.firstName} />
        <DetailField label={t("students.lastName")} value={session.lastName} />
        <DetailField label={t("accounts.loginId")} value={session.loginId} />
        <DetailField
          label={t("profile.accountType")}
          value={session.accountType === "admin" ? t("accounts.admins") : t("accounts.instructors")}
        />
        <DetailField label={t("students.status")} value={<StatusBadge status="active" />} />
      </DetailSection>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-lg font-medium">{t("profile.photo")}</h2>
          <p className="text-sm text-muted-foreground">
          </p>
        </div>
        <div className="flex items-center gap-3">
          {photoUrl ? (
            <div className="flex items-center gap-2">
              <img
                src={photoUrl}
                alt="Profile"
                className="h-12 w-12 rounded-full object-cover"
              />
              <button
                type="button"
                onClick={() => {
                  setPhotoUrl(undefined)
                  onUpdatePhoto?.("")
                }}
                className="flex size-8 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600"
                aria-label="Remove profile picture"
              >
                <XIcon className="size-4" />
              </button>
            </div>
          ) : (
            <>
              <input
                id="profile-photo"
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={(e) => {
                  const input = (e.currentTarget.parentElement as HTMLElement)?.querySelector('#profile-photo') as HTMLInputElement | null
                  input?.click()
                }}
                className="inline-flex items-center gap-2 rounded-md border px-3 py-1 text-sm font-semibold"
              >
                <ImageIcon className="size-4" />
                {t("profile.upload")}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-lg font-medium">{t("profile.password")}</h2>
          <p className="text-sm text-muted-foreground">
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button variant="outline">{t("profile.changePassword")}</Button>}>
            {t("profile.changePassword")}
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>{t("profile.changePassword")}</DialogTitle>
                <DialogDescription />
              </DialogHeader>

              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="new-password">{t("profile.newPassword")}</Label>
                  <Input
                    id="new-password"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="confirm-password">{t("profile.confirmPassword")}</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
              </div>

              <DialogFooter>
                <Button type="submit">{t("profile.updatePassword")}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
