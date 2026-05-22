import { Badge } from "@/components/ui/badge"
import { formatClassStatus } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { ClassStatus } from "@/types/classes"
import { CheckIcon, EuroIcon, type LucideIcon } from "lucide-react"

const ACTION_ICON_STROKE = 2.25

type ActionIconProps = {
  icon: LucideIcon
  className?: string
}

export function ActionIcon({ icon: Icon, className }: ActionIconProps) {
  return (
    <Icon
      className={cn("size-3.5 shrink-0", className)}
      strokeWidth={ACTION_ICON_STROKE}
      aria-hidden
    />
  )
}

function BadgeIcon({ icon: Icon, className }: ActionIconProps) {
  return (
    <Icon
      className={cn("size-3 shrink-0", className)}
      strokeWidth={ACTION_ICON_STROKE}
      aria-hidden
    />
  )
}

export const classActionStyles = {
  completed:
    "border-transparent bg-blue-600/10 text-blue-500 hover:bg-blue-600/10 dark:bg-blue-600/20",
  paid: "border-transparent bg-emerald-600/10 text-emerald-500 hover:bg-emerald-600/10 dark:bg-emerald-600/20",
  edit: "border-transparent bg-blue-600/10 text-blue-500 hover:bg-blue-600/10 dark:bg-blue-600/20",
} as const

const statusStyles: Record<ClassStatus, string> = {
  scheduled: "bg-muted text-muted-foreground hover:bg-muted/80",
  completed: classActionStyles.completed,
  cancelled:
    "border-border bg-input/30 text-foreground hover:bg-muted hover:text-muted-foreground",
}

type ClassStatusBadgeProps = {
  status: ClassStatus
}

export function ClassStatusBadge({ status }: ClassStatusBadgeProps) {
  return (
    <Badge
      variant={status === "cancelled" ? "outline" : "secondary"}
      className={cn(statusStyles[status], "gap-1.5 shadow-none pl-1.5 pr-2 py-0.5")}
    >
      {status === "completed" ? (
        <BadgeIcon icon={CheckIcon} />
      ) : status === "scheduled" ? (
        <div className="h-1.5 w-1.5 rounded-full bg-foreground/50" />
      ) : null}
      {formatClassStatus(status)}
    </Badge>
  )
}

export function PaidBadge() {
  return (
    <Badge variant="secondary" className={cn(classActionStyles.paid, "gap-1.5 shadow-none pl-1.5 pr-2 py-0.5")}>
      <BadgeIcon icon={EuroIcon} />
      Paid
    </Badge>
  )
}
