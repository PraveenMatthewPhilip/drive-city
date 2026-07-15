import { cn } from "@/lib/utils"
import { useTranslation } from "@/lib/i18n"

export type AccountTab = "instructors" | "admins"

const tabIds: AccountTab[] = ["instructors", "admins"]

type AccountTypeTabsProps = {
  value: AccountTab
  onChange: (value: AccountTab) => void
}

export function AccountTypeTabs({ value, onChange }: AccountTypeTabsProps) {
  const { t } = useTranslation()

  const tabLabels: Record<AccountTab, string> = {
    instructors: t("accounts.instructors"),
    admins: t("accounts.admins"),
  }

  return (
    <div className="flex items-center gap-1 rounded-2xl border border-border p-1">
      {tabIds.map((id) => (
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
