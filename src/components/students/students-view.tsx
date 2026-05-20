import { useState } from "react"

import { RowActionsMenu } from "@/components/row-actions-menu"
import { AddStudentDialog } from "@/components/students/add-student-dialog"
import { EditStudentDialog } from "@/components/students/edit-student-dialog"
import { StatusBadge } from "@/components/status-badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDate, formatRegistrationType } from "@/lib/format"
import type { Instructor, Student } from "@/types/people"

type StudentsViewProps = {
  students: Student[]
  instructors: Instructor[]
  onAddStudent?: (student: Student) => void
  onUpdateStudent: (student: Student) => void
  onSelectStudent: (studentId: string) => void
}

export function StudentsView({
  students,
  instructors,
  onAddStudent,
  onUpdateStudent,
  onSelectStudent,
}: StudentsViewProps) {
  const [editingStudent, setEditingStudent] = useState<Student | null>(null)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            Students
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage student registrations and status.
          </p>
        </div>
        {onAddStudent ? (
          <AddStudentDialog instructors={instructors} onAdd={onAddStudent} />
        ) : null}
      </div>

      <div className="rounded-2xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>First name</TableHead>
              <TableHead>Last name</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Registered date</TableHead>
              <TableHead>Registration type</TableHead>
              <TableHead className="w-12">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="h-24 text-center text-muted-foreground"
                >
                  No students yet. Add your first student to get started.
                </TableCell>
              </TableRow>
            ) : (
              students.map((student) => (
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
                  <TableCell className="font-medium">
                    {student.firstName}
                  </TableCell>
                  <TableCell>{student.lastName}</TableCell>
                  <TableCell>
                    <StatusBadge status={student.status} />
                  </TableCell>
                  <TableCell>{formatDate(student.registeredDate)}</TableCell>
                  <TableCell>
                    {formatRegistrationType(student.registrationType)}
                  </TableCell>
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
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {editingStudent ? (
        <EditStudentDialog
          student={editingStudent}
          instructors={instructors}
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
