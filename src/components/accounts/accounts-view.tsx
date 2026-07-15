import { useState } from "react"

import {
  AccountTypeTabs,
  type AccountTab,
} from "@/components/accounts/account-type-tabs"
import { AddAccountDialog } from "@/components/accounts/add-account-dialog"
import { AdminsView } from "@/components/accounts/admins-view"
import { DetailPageHeader } from "@/components/detail-page-header"
import { InstructorsView } from "@/components/instructors/instructors-view"
import { useTranslation } from "@/lib/i18n"
import type { Admin, Instructor } from "@/types/people"

type AccountsViewProps = {
  instructors: Instructor[]
  admins: Admin[]
  onAddInstructor?: (instructor: Instructor) => void
  onAddAdmin?: (admin: Admin) => void
  onUpdateInstructor: (instructor: Instructor) => void
  onUpdateAdmin: (admin: Admin) => void
  onSelectInstructor: (instructorId: string) => void
  onBack: () => void
}

export function AccountsView({
  instructors,
  admins,
  onAddInstructor,
  onAddAdmin,
  onUpdateInstructor,
  onUpdateAdmin,
  onSelectInstructor,
  onBack,
}: AccountsViewProps) {
  const { t } = useTranslation()
  const [activeTab, setActiveTab] = useState<AccountTab>("instructors")

  return (
    <div className="space-y-8">
      <div className="space-y-6">
        <DetailPageHeader
          title={t("accounts.title")}
          description=""
          onBack={onBack}
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <AccountTypeTabs value={activeTab} onChange={setActiveTab} />
          {onAddInstructor && onAddAdmin ? (
            <AddAccountDialog
              onAddInstructor={onAddInstructor}
              onAddAdmin={onAddAdmin}
            />
          ) : null}
        </div>
      </div>

      {activeTab === "instructors" ? (
        <InstructorsView
          embedded
          instructors={instructors}
          onUpdateInstructor={onUpdateInstructor}
          onSelectInstructor={onSelectInstructor}
        />
      ) : (
        <AdminsView admins={admins} onUpdateAdmin={onUpdateAdmin} />
      )}
    </div>
  )
}
