import { cn } from "@/lib/utils"
import type { ClassStatusFilter } from "@/types/classes"

const filterTabs: { id: ClassStatusFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "completed", label: "Completed" },
  { id: "scheduled", label: "Scheduled" },
]

type ClassFilterTabsProps = {
  value: ClassStatusFilter
  onChange: (value: ClassStatusFilter) => void
}

export function ClassFilterTabs({ value, onChange }: ClassFilterTabsProps) {
  return (
    <div className="flex items-center gap-1 rounded-2xl border border-border p-1">
      {filterTabs.map((tab) => (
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
          {tab.label}
        </button>
      ))}
    </div>
  )
}

export function getClassFilterLabel(filter: ClassStatusFilter) {
  return filterTabs.find((tab) => tab.id === filter)?.label ?? filter
}
