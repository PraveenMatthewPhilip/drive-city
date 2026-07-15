import { cn } from "@/lib/utils"
import { useTranslation } from "@/lib/i18n"
import { useFormat } from "@/lib/hooks/use-format"
import type { ClassStatusFilter, LessonClassType } from "@/types/classes"

const classTypeTabIds: (LessonClassType | "all")[] = [
  "all",
  "nachfahrt",
  "autobahnfahrt",
  "uberlandfahrt",
  "fahruebungsstunde",
  "manual",
]

type ClassFilterTabsProps = {
  value: ClassStatusFilter
  onChange: (value: ClassStatusFilter) => void
  counts?: Partial<Record<ClassStatusFilter, number>>
}

export function ClassFilterTabs({ value, onChange, counts }: ClassFilterTabsProps) {
  const { t } = useTranslation()
  const { formatClassStatus } = useFormat()

  const filterTabs: { id: ClassStatusFilter; label: string }[] = [
    { id: "all", label: t("common.all") },
    { id: "completed", label: formatClassStatus("completed") },
    { id: "scheduled", label: formatClassStatus("scheduled") },
  ]

  return (
    <div className="flex items-center gap-1 rounded-2xl border border-border p-1">
      {filterTabs.map((tab) => {
        const count = counts?.[tab.id]
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={cn(
              "rounded-xl px-3 py-1.5 text-sm font-medium transition-colors",
              value === tab.id
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            )}
          >
            {tab.label} {count !== undefined && `(${count})`}
          </button>
        )
      })}
    </div>
  )
}

type ClassTypeFilterTabsProps = {
  value: LessonClassType | "all"
  onChange: (value: LessonClassType | "all") => void
}

export function ClassTypeFilterTabs({ value, onChange }: ClassTypeFilterTabsProps) {
  const { t } = useTranslation()
  const { formatLessonClassType } = useFormat()

  return (
    <div className="flex items-center gap-1 rounded-2xl border border-border p-1 overflow-x-auto">
      {classTypeTabIds.map((id) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          className={cn(
            "rounded-xl px-3 py-1.5 text-sm font-medium transition-colors whitespace-nowrap",
            value === id
              ? "bg-muted text-foreground"
              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
          )}
        >
          {id === "all" ? t("common.all") : formatLessonClassType(id)}
        </button>
      ))}
    </div>
  )
}
