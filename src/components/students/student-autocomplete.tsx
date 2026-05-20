import { PersonAutocomplete } from "@/components/person-autocomplete"
import type { Student } from "@/types/people"

type StudentAutocompleteProps = {
  students: Student[]
  value: string
  onChange: (studentId: string) => void
  required?: boolean
}

export function StudentAutocomplete({
  students,
  value,
  onChange,
  required,
}: StudentAutocompleteProps) {
  return (
    <PersonAutocomplete
      items={students}
      value={value}
      onChange={onChange}
      label="Student"
      inputId="class-student"
      placeholder="Search students..."
      emptyMessage="No students found."
      required={required}
      clearQueryOnOpen
      inputWrapperClassName="w-full"
    />
  )
}
