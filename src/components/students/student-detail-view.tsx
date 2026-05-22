import { useMemo, useState } from "react"

import {
  ClassFilterTabs,
  ClassTypeFilterTabs,
} from "@/components/class-filter-tabs"
import { ClassStatusBadge } from "@/components/class-status-badge"
import { DetailField, DetailSection } from "@/components/detail-section"
import { DetailPageHeader } from "@/components/detail-page-header"
import { EditStudentDialog } from "@/components/students/edit-student-dialog"
import { RowActionsMenu } from "@/components/row-actions-menu"
import { StatusBadge } from "@/components/status-badge"
import { Badge } from "@/components/ui/badge"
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
  formatLicenseType,
  formatRegistrationType,
  formatTimeRange,
  formatVehicleType,
} from "@/lib/format"
import { printBookedClasses } from "@/lib/print-booked-classes"
import { cn } from "@/lib/utils"
import type { BookedClass, ClassStatusFilter, LessonClassType } from "@/types/classes"
import type { Instructor, Student } from "@/types/people"
import { EuroIcon, PrinterIcon } from "lucide-react"

function calculateClassHours(startTime: string, endTime: string): number {
  const [startHours, startMinutes] = startTime.split(':').map(Number)
  const [endHours, endMinutes] = endTime.split(':').map(Number)
  const startTotalMinutes = startHours * 60 + startMinutes
  const endTotalMinutes = endHours * 60 + endMinutes
  return (endTotalMinutes - startTotalMinutes) / 60
}

type StudentDetailViewProps = {
  student: Student
  bookedClasses: BookedClass[]
  instructors: Instructor[]
  examLocations?: { id: string; name: string; address: string }[]
  onBack: () => void
  onUpdateStudent: (student: Student) => void
}

function filterBookedClasses(
  bookedClasses: BookedClass[],
  statusFilter: ClassStatusFilter,
  classTypeFilter: LessonClassType | "all"
) {
  let filtered = bookedClasses

  if (statusFilter !== "all") {
    filtered = filtered.filter(
      (bookedClass) => bookedClass.status === statusFilter
    )
  }

  if (classTypeFilter !== "all") {
    filtered = filtered.filter(
      (bookedClass) => bookedClass.classType === classTypeFilter
    )
  }

  return filtered
}

export function StudentDetailView({
  student,
  bookedClasses,
  instructors,
  examLocations = [],
  onBack,
  onUpdateStudent,
}: StudentDetailViewProps) {
  const [statusFilter, setStatusFilter] =
    useState<ClassStatusFilter>("scheduled")
  const [classTypeFilter, setClassTypeFilter] = useState<LessonClassType | "all">("all")
  const [editOpen, setEditOpen] = useState(false)
  const [contentOpen, setContentOpen] = useState(true)

  const filteredClasses = useMemo(
    () => filterBookedClasses(bookedClasses, statusFilter, "all"),
    [bookedClasses, statusFilter]
  )

  const statusCounts = useMemo(() => {
    return {
      all: bookedClasses.length,
      completed: bookedClasses.filter((c) => c.status === "completed").length,
      scheduled: bookedClasses.filter((c) => c.status === "scheduled").length,
    }
  }, [bookedClasses])

  const hoursProgress = useMemo(() => {
    let filteredClasses = bookedClasses

    if (classTypeFilter !== "all") {
      filteredClasses = filteredClasses.filter(
        (c) => c.classType === classTypeFilter
      )
    }

    const completedHours = filteredClasses
      .filter((c) => c.status === "completed")
      .reduce((sum, c) => sum + calculateClassHours(c.startTime, c.endTime), 0)
    const plannedHours = filteredClasses
      .filter((c) => c.status === "scheduled")
      .reduce((sum, c) => sum + calculateClassHours(c.startTime, c.endTime), 0)
    return { completed: completedHours, planned: plannedHours }
  }, [bookedClasses, classTypeFilter])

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
      classes: filteredClasses,
      getInstructorName: (instructorId) => instructorName(instructorId),
      examLocations,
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
        >
          <StatusBadge status={student.status} />
        </DetailPageHeader>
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
            label="Registered date"
            value={formatDate(student.registeredDate)}
          />
          <DetailField
            label="Registration type"
            value={formatRegistrationType(student.registrationType)}
          />
          <DetailField
            label="License type"
            value={formatLicenseType(student.licenseType)}
          />
          <DetailField
            label="Instructor"
            value={instructorName(student.defaultInstructorId)}
          />
        </DetailSection>
      )}

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-medium">Hours progress</h2>
          <ClassTypeFilterTabs value={classTypeFilter} onChange={setClassTypeFilter} />
        </div>
        <div className="rounded-2xl border border-border bg-muted/20 p-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Completed</p>
              <p className="text-2xl font-semibold">
                {hoursProgress.completed.toFixed(1)}h
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Planned</p>
              <p className="text-2xl font-semibold">
                {hoursProgress.planned.toFixed(1)}h
              </p>
            </div>
          </div>
          {hoursProgress.completed + hoursProgress.planned > 0 && (
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total progress</span>
                <span className="font-medium">
                  {((hoursProgress.completed / (hoursProgress.completed + hoursProgress.planned)) * 100).toFixed(0)}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-border">
                <div
                  className="h-full bg-primary transition-all"
                  style={{
                    width: `${(hoursProgress.completed / (hoursProgress.completed + hoursProgress.planned)) * 100}%`,
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-medium">Booked classes</h2>
          <div className="flex items-center gap-2">
            <ClassFilterTabs value={statusFilter} onChange={setStatusFilter} counts={statusCounts} />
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
                <TableHead className="text-center">Payment</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClasses.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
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
                    <TableCell className="text-center">
                      <Badge
                        variant="secondary"
                        className={cn(
                          "aspect-square p-1.5 rounded-full",
                          bookedClass.paid
                            ? "bg-emerald-600 text-white hover:bg-emerald-600/90 hover:text-white shadow-none"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        <EuroIcon className="size-3 shrink-0" />
                      </Badge>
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
