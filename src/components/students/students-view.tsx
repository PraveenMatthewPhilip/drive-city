import { useState, useMemo } from "react"

import { RowActionsMenu } from "@/components/row-actions-menu"
import { AddStudentDialog } from "@/components/students/add-student-dialog"
import { EditStudentDialog } from "@/components/students/edit-student-dialog"
import { StatusBadge } from "@/components/status-badge"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatLicenseType } from "@/lib/format"
import { useFormat } from "@/lib/hooks/use-format"
import { useTranslation } from "@/lib/i18n"
import { ArrowUpDownIcon, Columns2Icon, SearchIcon } from "lucide-react"
import type { Instructor, LicenseTypeOption, Student } from "@/types/people"

type StudentsViewProps = {
  students: Student[]
  instructors: Instructor[]
  licenseTypes: LicenseTypeOption[]
  onAddStudent?: (student: Student) => void
  onUpdateStudent?: (student: Student) => void
  onSelectStudent: (studentId: string) => void
}

type SortField = "firstName" | "lastName" | "status" | "registeredDate" | "registrationType" | "licenseType"

type SortDirection = "asc" | "desc"

type ColumnVisibility = {
  firstName: boolean
  lastName: boolean
  status: boolean
  registeredDate: boolean
  registrationType: boolean
  licenseType: boolean
}

export function StudentsView({
  students,
  instructors,
  licenseTypes,
  onAddStudent,
  onUpdateStudent,
  onSelectStudent,
}: StudentsViewProps) {
  const { t } = useTranslation()
  const { formatDate, formatRegistrationType } = useFormat()
  const [editingStudent, setEditingStudent] = useState<Student | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [sortField, setSortField] = useState<SortField>("registeredDate")
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc")
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibility>({
    firstName: true,
    lastName: true,
    status: true,
    registeredDate: true,
    registrationType: true,
    licenseType: true,
  })

  const filteredAndSortedStudents = useMemo(() => {
    let filtered = students

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (student) =>
          student.firstName.toLowerCase().includes(query) ||
          student.lastName.toLowerCase().includes(query)
      )
    }

    const sorted = [...filtered].sort((a, b) => {
      let comparison = 0

      switch (sortField) {
        case "firstName":
          comparison = a.firstName.localeCompare(b.firstName)
          break
        case "lastName":
          comparison = a.lastName.localeCompare(b.lastName)
          break
        case "status":
          comparison = a.status.localeCompare(b.status)
          break
        case "registeredDate":
          comparison = new Date(a.registeredDate).getTime() - new Date(b.registeredDate).getTime()
          break
        case "registrationType":
          comparison = a.registrationType.localeCompare(b.registrationType)
          break
        case "licenseType":
          comparison = a.licenseType.localeCompare(b.licenseType)
          break
        default:
          comparison = 0
      }

      return sortDirection === "asc" ? comparison : -comparison
    })

    return sorted
  }, [students, searchQuery, sortField, sortDirection])

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          {t("students.title")}
        </h1>
        {onAddStudent ? (
          <AddStudentDialog
            instructors={instructors}
            licenseTypes={licenseTypes}
            onAdd={onAddStudent}
          />
        ) : null}
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 min-w-[200px]">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder={t("students.searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger className="ml-auto hidden h-8 lg:flex inline-flex items-center gap-2 rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
            Columns
            <Columns2Icon className="ml-2 size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[150px]">
            <DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
              checked={columnVisibility.firstName}
              onCheckedChange={(checked) =>
                setColumnVisibility((prev) => ({ ...prev, firstName: checked as boolean }))
              }
              className="capitalize"
            >
              {t("students.firstName")}
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={columnVisibility.lastName}
              onCheckedChange={(checked) =>
                setColumnVisibility((prev) => ({ ...prev, lastName: checked as boolean }))
              }
              className="capitalize"
            >
              {t("students.lastName")}
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={columnVisibility.status}
              onCheckedChange={(checked) =>
                setColumnVisibility((prev) => ({ ...prev, status: checked as boolean }))
              }
              className="capitalize"
            >
              {t("students.status")}
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={columnVisibility.registeredDate}
              onCheckedChange={(checked) =>
                setColumnVisibility((prev) => ({ ...prev, registeredDate: checked as boolean }))
              }
              className="capitalize"
            >
              {t("students.registeredDate")}
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={columnVisibility.registrationType}
              onCheckedChange={(checked) =>
                setColumnVisibility((prev) => ({ ...prev, registrationType: checked as boolean }))
              }
              className="capitalize"
            >
              {t("students.registrationType")}
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={columnVisibility.licenseType}
              onCheckedChange={(checked) =>
                setColumnVisibility((prev) => ({ ...prev, licenseType: checked as boolean }))
              }
              className="capitalize"
            >
              {t("students.licenseType")}
            </DropdownMenuCheckboxItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="rounded-2xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              {columnVisibility.firstName && (
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("firstName")}
                    className="flex items-center gap-1 hover:text-foreground/80"
                  >
                    {t("students.firstName")}
                    {sortField === "firstName" && (
                      <ArrowUpDownIcon className="size-3" />
                    )}
                  </button>
                </TableHead>
              )}
              {columnVisibility.lastName && (
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("lastName")}
                    className="flex items-center gap-1 hover:text-foreground/80"
                  >
                    {t("students.lastName")}
                    {sortField === "lastName" && (
                      <ArrowUpDownIcon className="size-3" />
                    )}
                  </button>
                </TableHead>
              )}
              {columnVisibility.status && (
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("status")}
                    className="flex items-center gap-1 hover:text-foreground/80"
                  >
                    {t("students.status")}
                    {sortField === "status" && (
                      <ArrowUpDownIcon className="size-3" />
                    )}
                  </button>
                </TableHead>
              )}
              {columnVisibility.registeredDate && (
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("registeredDate")}
                    className="flex items-center gap-1 hover:text-foreground/80"
                  >
                    {t("students.registeredDate")}
                    {sortField === "registeredDate" && (
                      <ArrowUpDownIcon className="size-3" />
                    )}
                  </button>
                </TableHead>
              )}
              {columnVisibility.registrationType && (
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("registrationType")}
                    className="flex items-center gap-1 hover:text-foreground/80"
                  >
                    {t("students.registrationType")}
                    {sortField === "registrationType" && (
                      <ArrowUpDownIcon className="size-3" />
                    )}
                  </button>
                </TableHead>
              )}
              {columnVisibility.licenseType && (
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("licenseType")}
                    className="flex items-center gap-1 hover:text-foreground/80"
                  >
                    {t("students.licenseType")}
                    {sortField === "licenseType" && (
                      <ArrowUpDownIcon className="size-3" />
                    )}
                  </button>
                </TableHead>
              )}
              <TableHead className="w-12">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSortedStudents.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-24 text-center text-muted-foreground"
                >
                  {searchQuery
                    ? t("common.noResults")
                    : t("students.noClasses")}
                </TableCell>
              </TableRow>
            ) : (
              filteredAndSortedStudents.map((student) => (
                <TableRow
                  key={student.id}
                  className="cursor-pointer"
                  tabIndex={0}
                  onClick={() => onSelectStudent(student.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault()
                      onSelectStudent(student.id)
                    }
                  }}
                >
                  {columnVisibility.firstName && (
                    <TableCell className="font-medium">
                      {student.firstName}
                    </TableCell>
                  )}
                  {columnVisibility.lastName && (
                    <TableCell>{student.lastName}</TableCell>
                  )}
                  {columnVisibility.status && (
                    <TableCell>
                      <StatusBadge status={student.status} />
                    </TableCell>
                  )}
                  {columnVisibility.registeredDate && (
                    <TableCell>{formatDate(student.registeredDate)}</TableCell>
                  )}
                  {columnVisibility.registrationType && (
                    <TableCell>
                      {formatRegistrationType(student.registrationType)}
                    </TableCell>
                  )}
                  {columnVisibility.licenseType && (
                    <TableCell>
                      {formatLicenseType(student.licenseType, licenseTypes)}
                    </TableCell>
                  )}
                  {onUpdateStudent ? (
                    <TableCell
                      className="w-12"
                      onClick={(event) => event.stopPropagation()}
                      onKeyDown={(event) => event.stopPropagation()}
                    >
                      <RowActionsMenu
                        label={`${student.firstName} ${student.lastName}`}
                        onEdit={() => setEditingStudent(student)}
                      />
                    </TableCell>
                  ) : (
                    <TableCell className="w-12" />
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {editingStudent && onUpdateStudent ? (
        <EditStudentDialog
          student={editingStudent}
          instructors={instructors}
          licenseTypes={licenseTypes}
          open
          onOpenChange={(open) => {
            if (!open) {
              setEditingStudent(null)
            }
          }}
          onSave={onUpdateStudent}
        />
      ) : null}
    </div>
  )
}
