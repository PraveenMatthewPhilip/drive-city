import { useState } from "react"

import { EditAdminDialog } from "@/components/accounts/edit-admin-dialog"
import { RowActionsMenu } from "@/components/row-actions-menu"
import { StatusBadge } from "@/components/status-badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useTranslation } from "@/lib/i18n"
import type { Admin } from "@/types/people"

type AdminsViewProps = {
  admins: Admin[]
  onUpdateAdmin: (admin: Admin) => void
}

export function AdminsView({ admins, onUpdateAdmin }: AdminsViewProps) {
  const { t } = useTranslation()
  const [editingAdmin, setEditingAdmin] = useState<Admin | null>(null)

  return (
    <div className="rounded-2xl border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("accounts.firstName")}</TableHead>
            <TableHead>{t("accounts.lastName")}</TableHead>
            <TableHead>{t("accounts.loginId")}</TableHead>
            <TableHead>{t("accounts.status")}</TableHead>
            <TableHead className="w-12">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {admins.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={5}
                className="h-24 text-center text-muted-foreground"
              >
                No admin accounts yet. Create one to get started.
              </TableCell>
            </TableRow>
          ) : (
            admins.map((admin) => (
              <TableRow key={admin.id}>
                <TableCell className="font-medium">{admin.firstName}</TableCell>
                <TableCell>{admin.lastName}</TableCell>
                <TableCell className="font-mono text-sm">
                  {admin.loginId}
                </TableCell>
                <TableCell>
                  <StatusBadge status={admin.status} />
                </TableCell>
                <TableCell
                  className="w-12"
                  onClick={(event) => event.stopPropagation()}
                  onKeyDown={(event) => event.stopPropagation()}
                >
                  <RowActionsMenu
                    label={`${admin.firstName} ${admin.lastName}`}
                    onEdit={() => setEditingAdmin(admin)}
                  />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {editingAdmin ? (
        <EditAdminDialog
          admin={editingAdmin}
          open
          onOpenChange={(open) => {
            if (!open) {
              setEditingAdmin(null)
            }
          }}
          onSave={onUpdateAdmin}
        />
      ) : null}
    </div>
  )
}
