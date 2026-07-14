import { cn } from "@/lib/utils"
import type { ClassStatusFilter, LessonClassType } from "@/types/classes"

const filterTabs: { id: ClassStatusFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "completed", label: "Completed" },
  { id: "scheduled", label: "Scheduled" },
]

const classTypeTabs: { id: LessonClassType | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "nachfahrt", label: "Nachfahrt" },
  { id: "autobahnfahrt", label: "Autobahnfahrt" },
  { id: "uberlandfahrt", label: "Überlandfahrt" },
  { id: "fahruebungsstunde", label: "Fahrübungstunde" },
  { id: "manual", label: "Manual gear" },
]

type ClassFilterTabsProps = {
  value: ClassStatusFilter
  onChange: (value: ClassStatusFilter) => void
  counts?: Partial<Record<ClassStatusFilter, number>>
}

export function ClassFilterTabs({ value, onChange, counts }: ClassFilterTabsProps) {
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

export function getClassFilterLabel(filter: ClassStatusFilter) {
  return filterTabs.find((tab) => tab.id === filter)?.label ?? filter
}

type ClassTypeFilterTabsProps = {
  value: LessonClassType | "all"
  onChange: (value: LessonClassType | "all") => void
}

export function ClassTypeFilterTabs({ value, onChange }: ClassTypeFilterTabsProps) {
  return (
    <div className="flex items-center gap-1 rounded-2xl border border-border p-1 overflow-x-auto">
      {classTypeTabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={cn(
            "rounded-xl px-3 py-1.5 text-sm font-medium transition-colors whitespace-nowrap",
            value === tab.id
              ? "bg-muted text-foreground"
              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

export function getClassTypeLabel(filter: LessonClassType | "all") {
  return classTypeTabs.find((tab) => tab.id === filter)?.label ?? filter
}
