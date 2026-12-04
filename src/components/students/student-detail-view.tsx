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
  formatLicenseType,
  formatTimeRange,
} from "@/lib/format"
import { useFormat } from "@/lib/hooks/use-format"
import { useTranslation } from "@/lib/i18n"
import { calculateProgress } from "@/lib/license-requirements"
import { printBookedClasses } from "@/lib/print-booked-classes"
import { cn } from "@/lib/utils"
import type { BookedClass, ClassStatusFilter, LessonClassType } from "@/types/classes"
import type { Instructor, LicenseTypeOption, Student } from "@/types/people"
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
  licenseTypes: LicenseTypeOption[]
  onBack: () => void
  onUpdateStudent?: (student: Student) => void
}

function filterBookedClasses(
  bookedClasses: BookedClass[],
  statusFilter: ClassStatusFilter,
  classTypeFilter: LessonClassType | "all",
  instructorFilter: string | "all"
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

  if (instructorFilter !== "all") {
    filtered = filtered.filter(
      (bookedClass) => bookedClass.instructorId === instructorFilter
    )
  }

  return filtered
}

export function StudentDetailView({
  student,
  bookedClasses,
  instructors,
  licenseTypes,
  onBack,
  onUpdateStudent,
}: StudentDetailViewProps) {
  const { t } = useTranslation()
  const { formatDate, formatRegistrationType, formatLessonClassType, formatVehicleType } = useFormat()
  const [statusFilter, setStatusFilter] =
    useState<ClassStatusFilter>("scheduled")
  const [classTypeFilter, setClassTypeFilter] = useState<LessonClassType | "all">("all")
  const [instructorFilter, setInstructorFilter] = useState<string | "all">("all")
  const [editOpen, setEditOpen] = useState(false)
  const [contentOpen, setContentOpen] = useState(true)

  const filteredClasses = useMemo(
    () => filterBookedClasses(bookedClasses, statusFilter, classTypeFilter, instructorFilter),
    [bookedClasses, statusFilter, classTypeFilter, instructorFilter]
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

    if (instructorFilter !== "all") {
      filteredClasses = filteredClasses.filter(
        (c) => c.instructorId === instructorFilter
      )
    }

    const completedHours = filteredClasses
      .filter((c) => c.status === "completed")
      .reduce((sum, c) => sum + calculateClassHours(c.startTime, c.endTime), 0)
    const plannedHours = filteredClasses
      .filter((c) => c.status === "scheduled")
      .reduce((sum, c) => sum + calculateClassHours(c.startTime, c.endTime), 0)
    return { completed: completedHours, planned: plannedHours }
  }, [bookedClasses, classTypeFilter, instructorFilter])

  const licenseProgress = useMemo(() => {
    const completedClasses = bookedClasses
      .filter((c) => c.status === "completed")
      .map((c) => ({
        classType: c.classType,
        durationMinutes: calculateClassHours(c.startTime, c.endTime) * 60,
      }))

    return calculateProgress(
      student.licenseType,
      student.registrationType,
      completedClasses,
      licenseTypes
    )
  }, [bookedClasses, student.licenseType, student.registrationType, licenseTypes])

  const filteredRequirements = useMemo(() => {
    if (classTypeFilter === "all") {
      return licenseProgress.requirements
    }
    return licenseProgress.requirements.filter((req) => req.classType === classTypeFilter)
  }, [licenseProgress, classTypeFilter])

  const filteredRequiredHours = useMemo(() => {
    return filteredRequirements.reduce((total, req) => total + req.minimumHours, 0)
  }, [filteredRequirements])

  const filteredCompletedHours = useMemo(() => {
    return filteredRequirements.reduce((total, req) => total + req.completedHours, 0)
  }, [filteredRequirements])

  const filteredRemainingHours = useMemo(() => {
    return Math.max(0, filteredRequiredHours - filteredCompletedHours)
  }, [filteredCompletedHours, filteredRequiredHours])

  const filteredOverallProgress = useMemo(() => {
    if (filteredRequiredHours === 0) return 0
    return Math.min((filteredCompletedHours / filteredRequiredHours) * 100, 100)
  }, [filteredCompletedHours, filteredRequiredHours])

  const progressPercentage = useMemo(() => {
    if (filteredRequiredHours > 0) {
      return filteredOverallProgress
    }

    const totalHours = hoursProgress.completed + hoursProgress.planned
    if (totalHours === 0) {
      return 0
    }

    return (hoursProgress.completed / totalHours) * 100
  }, [filteredOverallProgress, filteredRequiredHours, hoursProgress])

  const isProgressComplete =
    filteredRequiredHours > 0 && filteredCompletedHours >= filteredRequiredHours

  const instructorName = (instructorId: string | null) => {
    if (!instructorId) {
      return t("common.none")
    }

    const instructor = instructors.find((item) => item.id === instructorId)
    return instructor
      ? `${instructor.firstName} ${instructor.lastName}`
      : t("booking.unknownInstructor")
  }

  const handlePrint = () => {
    printBookedClasses({
      studentName: `${student.firstName} ${student.lastName}`,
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
        >
          <StatusBadge status={student.status} />
        </DetailPageHeader>
        {onUpdateStudent && (
          <RowActionsMenu
            label={`${student.firstName} ${student.lastName}`}
            onEdit={() => setEditOpen(true)}
          />
        )}
      </div>

      {contentOpen && (
        <DetailSection>
          <DetailField label={t("students.firstName")} value={student.firstName} />
          <DetailField label={t("students.lastName")} value={student.lastName} />
          <DetailField
            label={t("students.registeredDate")}
            value={formatDate(student.registeredDate)}
          />
          <DetailField
            label={t("students.registrationType")}
            value={formatRegistrationType(student.registrationType)}
          />
          <DetailField
            label={t("students.licenseType")}
            value={formatLicenseType(student.licenseType, licenseTypes)}
          />
          <DetailField
            label={t("students.defaultInstructor")}
            value={instructorName(student.defaultInstructorId)}
          />
        </DetailSection>
      )}

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-medium">
            {licenseProgress.totalMinimumHours > 0
              ? t("students.hoursAndRequirements")
              : t("students.hoursProgress")}
          </h2>
          <ClassTypeFilterTabs value={classTypeFilter} onChange={setClassTypeFilter} licenseType={student.licenseType} />
        </div>
        <div className="rounded-2xl border border-border bg-muted/20 p-4">
          <div className="mb-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t("students.completed")}</p>
              <p className="text-2xl font-semibold">
                {hoursProgress.completed.toFixed(1)}h
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t("students.planned")}</p>
              <p className="text-2xl font-semibold">
                {hoursProgress.planned.toFixed(1)}h
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t("students.required")}</p>
              <p className="text-2xl font-semibold">
                {filteredRequiredHours}h
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t("students.remaining")}</p>
              <p className="text-2xl font-semibold">
                {filteredRemainingHours.toFixed(1)}h
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-end text-sm">
              <span className="font-medium">{progressPercentage.toFixed(0)}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-border">
              <div
                className={cn(
                  "h-full transition-all",
                  isProgressComplete ? "bg-emerald-600" : "bg-primary"
                )}
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-medium">{t("students.bookedClasses")}</h2>
          <div className="flex items-center gap-2">
            <ClassFilterTabs value={statusFilter} onChange={setStatusFilter} counts={statusCounts} />
            <select
              value={instructorFilter}
              onChange={(e) => setInstructorFilter(e.target.value)}
              className="rounded-xl border border-border bg-background px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="all">{t("students.allInstructors")}</option>
              {instructors.map((instructor) => (
                <option key={instructor.id} value={instructor.id}>
                  {instructor.firstName} {instructor.lastName}
                </option>
              ))}
            </select>
            <Button
              variant="outline"
              size="icon-sm"
              onClick={handlePrint}
              aria-label={t("students.printBookedClasses")}
            >
              <PrinterIcon />
            </Button>
          </div>
        </div>

        <div className="rounded-2xl border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("students.number")}</TableHead>
                <TableHead>{t("students.date")}</TableHead>
                <TableHead>{t("students.time")}</TableHead>
                <TableHead>{t("students.instructor")}</TableHead>
                <TableHead>{t("students.classType")}</TableHead>
                <TableHead>{t("students.vehicle")}</TableHead>
                <TableHead>{t("students.status")}</TableHead>
                <TableHead className="text-center">{t("students.payment")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClasses.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="h-24 text-center text-muted-foreground"
                  >
                    {bookedClasses.length === 0
                      ? t("students.noClassesBooked")
                      : t("students.noClassesMatchFilter")}
                  </TableCell>
                </TableRow>
              ) : (
                filteredClasses.map((bookedClass, index) => (
                  <TableRow key={bookedClass.id}>
                    <TableCell className="text-muted-foreground">{index + 1}</TableCell>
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

      {onUpdateStudent && (
        <EditStudentDialog
          student={student}
          instructors={instructors}
          licenseTypes={licenseTypes}
          open={editOpen}
          onOpenChange={setEditOpen}
          onSave={onUpdateStudent}
        />
      )}
    </div>
  )
}
