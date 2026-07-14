import { cn } from "@/lib/utils"

export type BookingTypeTab = "class" | "other" | "vacation"

const bookingTypeTabs: { id: BookingTypeTab; label: string }[] = [
  { id: "class", label: "Class" },
  { id: "other", label: "Theory" },
  { id: "vacation", label: "Vacation" },
]

type BookingTypeTabsProps = {
  value: BookingTypeTab
  onChange: (value: BookingTypeTab) => void
}

export function BookingTypeTabs({ value, onChange }: BookingTypeTabsProps) {
  return (
    <div className="flex items-center gap-1 rounded-2xl border border-border p-1">
      {bookingTypeTabs.map((tab) => (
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

export function getBookingTypeLabel(tab: BookingTypeTab) {
  return bookingTypeTabs.find((t) => t.id === tab)?.label ?? tab
}
