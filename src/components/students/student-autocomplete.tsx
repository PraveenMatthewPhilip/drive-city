import { PersonAutocomplete } from "@/components/person-autocomplete"
import { useTranslation } from "@/lib/i18n"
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
  const { t } = useTranslation()

  return (
    <PersonAutocomplete
      items={students}
      value={value}
      onChange={onChange}
      label={t("booking.student")}
      inputId="class-student"
      placeholder={t("students.searchPlaceholder")}
      emptyMessage={t("students.noStudentsFound")}
      required={required}
      clearQueryOnOpen
      inputWrapperClassName="w-full"
    />
  )
}
