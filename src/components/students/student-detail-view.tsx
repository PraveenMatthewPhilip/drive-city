import { useMemo, useState } from "react"

import {
  ClassFilterTabs,
  getClassFilterLabel,
} from "@/components/class-filter-tabs"
import { ClassStatusBadge } from "@/components/class-status-badge"
import { DetailField, DetailSection } from "@/components/detail-section"
import { DetailPageHeader } from "@/components/detail-page-header"
import { EditStudentDialog } from "@/components/students/edit-student-dialog"
import { RowActionsMenu } from "@/components/row-actions-menu"
import { StatusBadge } from "@/components/status-badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  formatDate,
  formatLessonClassType,
  formatRegistrationType,
  formatTimeRange,
  formatVehicleType,
} from "@/lib/format"
import { printBookedClasses } from "@/lib/print-booked-classes"
import type { BookedClass, ClassStatusFilter } from "@/types/classes"
import type { Instructor, Student } from "@/types/people"
import { PrinterIcon } from "lucide-react"

type StudentDetailViewProps = {
  student: Student
  bookedClasses: BookedClass[]
  instructors: Instructor[]
  onBack: () => void
  onUpdateStudent: (student: Student) => void
}

function filterBookedClasses(
  bookedClasses: BookedClass[],
  statusFilter: ClassStatusFilter
) {
  if (statusFilter === "all") {
    return bookedClasses
  }

  return bookedClasses.filter(
    (bookedClass) => bookedClass.status === statusFilter
  )
}

export function StudentDetailView({
  student,
  bookedClasses,
  instructors,
  onBack,
  onUpdateStudent,
}: StudentDetailViewProps) {
  const [statusFilter, setStatusFilter] =
    useState<ClassStatusFilter>("scheduled")
  const [editOpen, setEditOpen] = useState(false)
  const [contentOpen, setContentOpen] = useState(true)

  const filteredClasses = useMemo(
    () => filterBookedClasses(bookedClasses, statusFilter),
    [bookedClasses, statusFilter]
  )

  const instructorName = (instructorId: string | null) => {
    if (!instructorId) {
      return "None"
    }

    const instructor = instructors.find((item) => item.id === instructorId)
    return instructor
      ? `${instructor.firstName} ${instructor.lastName}`
      : "Unknown instructor"
  }

  const handlePrint = () => {
    printBookedClasses({
      studentName: `${student.firstName} ${student.lastName}`,
      filterLabel: getClassFilterLabel(statusFilter),
      classes: filteredClasses,
      getInstructorName: (instructorId) => instructorName(instructorId),
    })
  }

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <DetailPageHeader
          title={`${student.firstName} ${student.lastName}`}
          onBack={onBack}
          collapsible
          defaultOpen
          onToggle={setContentOpen}
        />
        <RowActionsMenu
          label={`${student.firstName} ${student.lastName}`}
          onEdit={() => setEditOpen(true)}
        />
      </div>

      {contentOpen && (
        <DetailSection>
          <DetailField label="First name" value={student.firstName} />
          <DetailField label="Last name" value={student.lastName} />
          <DetailField
            label="Status"
            value={<StatusBadge status={student.status} />}
          />
          <DetailField
            label="Registered date"
            value={formatDate(student.registeredDate)}
          />
          <DetailField
            label="Registration type"
            value={formatRegistrationType(student.registrationType)}
          />
          <DetailField
            label="Instructor"
            value={instructorName(student.defaultInstructorId)}
          />
        </DetailSection>
      )}

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-medium">Booked classes</h2>
          <div className="flex items-center gap-2">
            <ClassFilterTabs value={statusFilter} onChange={setStatusFilter} />
            <Button
              variant="outline"
              size="icon-sm"
              onClick={handlePrint}
              aria-label="Print booked classes"
            >
              <PrinterIcon />
            </Button>
          </div>
        </div>

        <div className="rounded-2xl border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Instructor</TableHead>
                <TableHead>Class type</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClasses.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-24 text-center text-muted-foreground"
                  >
                    {bookedClasses.length === 0
                      ? "No classes booked yet."
                      : "No classes match the selected filter."}
                  </TableCell>
                </TableRow>
              ) : (
                filteredClasses.map((bookedClass) => (
                  <TableRow key={bookedClass.id}>
                    <TableCell>{formatDate(bookedClass.date)}</TableCell>
                    <TableCell>
                      {formatTimeRange(
                        bookedClass.startTime,
                        bookedClass.endTime
                      )}
                    </TableCell>
                    <TableCell>
                      {instructorName(bookedClass.instructorId)}
                    </TableCell>
                    <TableCell>
                      {formatLessonClassType(bookedClass.classType)}
                    </TableCell>
                    <TableCell>
                      {formatVehicleType(bookedClass.vehicleType)}
                    </TableCell>
                    <TableCell>
                      <ClassStatusBadge status={bookedClass.status} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </section>

      <EditStudentDialog
        student={student}
        instructors={instructors}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSave={onUpdateStudent}
      />
    </div>
  )
}
