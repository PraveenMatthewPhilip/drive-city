import { useState } from "react"

import { AddInstructorDialog } from "@/components/instructors/add-instructor-dialog"
import { EditInstructorDialog } from "@/components/instructors/edit-instructor-dialog"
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
import type { Instructor } from "@/types/people"

type InstructorsViewProps = {
  instructors: Instructor[]
  onAddInstructor?: (instructor: Instructor) => void
  onUpdateInstructor: (instructor: Instructor) => void
  onSelectInstructor: (instructorId: string) => void
  embedded?: boolean
}

export function InstructorsView({
  instructors,
  onAddInstructor,
  onUpdateInstructor,
  onSelectInstructor,
  embedded = false,
}: InstructorsViewProps) {
  const { t } = useTranslation()
  const [editingInstructor, setEditingInstructor] =
    useState<Instructor | null>(null)

  return (
    <div className={embedded ? "space-y-4" : "space-y-6"}>
      {!embedded ? (
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-heading text-2xl font-semibold tracking-tight">
              {t("instructors.title")}
            </h1>
            <p className="text-sm text-muted-foreground">
            </p>
          </div>
          {onAddInstructor ? (
            <AddInstructorDialog onAdd={onAddInstructor} />
          ) : null}
        </div>
      ) : null}

      <div className="rounded-2xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("instructors.firstName")}</TableHead>
              <TableHead>{t("instructors.lastName")}</TableHead>
              <TableHead>{t("instructors.loginId")}</TableHead>
              <TableHead>{t("instructors.status")}</TableHead>
              <TableHead>{t("instructors.color")}</TableHead>
              <TableHead className="w-12">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {instructors.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="h-24 text-center text-muted-foreground"
                >
                  No instructors yet. Add your first instructor to get started.
                </TableCell>
              </TableRow>
            ) : (
              instructors.map((instructor) => (
                <TableRow
                  key={instructor.id}
                  className="cursor-pointer"
                  tabIndex={0}
                  onClick={() => onSelectInstructor(instructor.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault()
                      onSelectInstructor(instructor.id)
                    }
                  }}
                >
                  <TableCell className="font-medium">
                    {instructor.firstName}
                  </TableCell>
                  <TableCell>{instructor.lastName}</TableCell>
                  <TableCell className="font-mono text-sm">
                    {instructor.loginId}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={instructor.status} />
                  </TableCell>
                  <TableCell>
                    <span
                      className="inline-block size-4 shrink-0 rounded-full ring-1 ring-border"
                      style={{ backgroundColor: instructor.defaultColor }}
                      aria-label={`Card color ${instructor.defaultColor}`}
                    />
                  </TableCell>
                  <TableCell
                    className="w-12"
                    onClick={(event) => event.stopPropagation()}
                    onKeyDown={(event) => event.stopPropagation()}
                  >
                    <RowActionsMenu
                      label={`${instructor.firstName} ${instructor.lastName}`}
                      onEdit={() => setEditingInstructor(instructor)}
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {editingInstructor ? (
        <EditInstructorDialog
          instructor={editingInstructor}
          open
          onOpenChange={(open) => {
            if (!open) {
              setEditingInstructor(null)
            }
          }}
          onSave={onUpdateInstructor}
        />
      ) : null}
    </div>
  )
}
