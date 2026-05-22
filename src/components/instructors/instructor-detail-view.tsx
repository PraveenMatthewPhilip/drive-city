import { useState } from "react"

import { DetailField, DetailSection } from "@/components/detail-section"
import { DetailPageHeader } from "@/components/detail-page-header"
import { EditInstructorDialog } from "@/components/instructors/edit-instructor-dialog"
import { RowActionsMenu } from "@/components/row-actions-menu"
import { StatusBadge } from "@/components/status-badge"
import type { Instructor } from "@/types/people"

type InstructorDetailViewProps = {
  instructor: Instructor
  onBack: () => void
  onUpdateInstructor: (instructor: Instructor) => void
}

export function InstructorDetailView({
  instructor,
  onBack,
  onUpdateInstructor,
}: InstructorDetailViewProps) {
  const [editOpen, setEditOpen] = useState(false)

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <DetailPageHeader
          title={`${instructor.firstName} ${instructor.lastName}`}
          description="Instructor profile."
          onBack={onBack}
        />
        <RowActionsMenu
          label={`${instructor.firstName} ${instructor.lastName}`}
          onEdit={() => setEditOpen(true)}
        />
      </div>

      <div className="space-y-2">
        <h2 className="text-lg font-semibold">Instructor details</h2>
        <DetailSection>
          <DetailField label="First name" value={instructor.firstName} />
        <DetailField label="Last name" value={instructor.lastName} />
        <DetailField label="Login ID" value={instructor.loginId} />
        <DetailField label="Password" value="••••••••" />
        <DetailField
          label="Status"
          value={<StatusBadge status={instructor.status} />}
        />
        <DetailField
          label="Card color"
          value={
            <span
              className="inline-block size-4 shrink-0 rounded-full ring-1 ring-border"
              style={{ backgroundColor: instructor.defaultColor }}
              aria-label={`Card color ${instructor.defaultColor}`}
            />
          }
        />
        </DetailSection>
      </div>

      <EditInstructorDialog
        instructor={instructor}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSave={onUpdateInstructor}
      />
    </div>
  )
}
