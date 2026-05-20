import { cn } from "@/lib/utils"

export type AccountTab = "instructors" | "admins"

const tabs: { id: AccountTab; label: string }[] = [
  { id: "instructors", label: "Instructors" },
  { id: "admins", label: "Admins" },
]

type AccountTypeTabsProps = {
  value: AccountTab
  onChange: (value: AccountTab) => void
}

export function AccountTypeTabs({ value, onChange }: AccountTypeTabsProps) {
  return (
    <div className="flex items-center gap-1 rounded-2xl border border-border p-1">
      {tabs.map((tab) => (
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
