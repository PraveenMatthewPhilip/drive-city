import { cn } from "@/lib/utils"
import { useTranslation } from "@/lib/i18n"

export type BookingTypeTab = "class" | "other" | "vacation"

const bookingTypeTabIds: BookingTypeTab[] = ["class", "other", "vacation"]

type BookingTypeTabsProps = {
  value: BookingTypeTab
  onChange: (value: BookingTypeTab) => void
}

export function BookingTypeTabs({ value, onChange }: BookingTypeTabsProps) {
  const { t } = useTranslation()

  const tabLabels: Record<BookingTypeTab, string> = {
    class: t("bookingType.class"),
    other: t("bookingType.theory"),
    vacation: t("bookingType.vacation"),
  }

  return (
    <div className="flex items-center gap-1 rounded-2xl border border-border p-1">
      {bookingTypeTabIds.map((id) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          className={cn(
            "rounded-xl px-3 py-1.5 text-sm font-medium transition-colors",
            value === id
              ? "bg-muted text-foreground"
              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
          )}
        >
          {tabLabels[id]}
        </button>
      ))}
    </div>
  )
}
