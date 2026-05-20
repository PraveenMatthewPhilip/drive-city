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
    "border-transparent bg-blue-600 text-white hover:bg-blue-600/90 dark:bg-blue-700 dark:hover:bg-blue-700/90",
  paid: "border-transparent bg-emerald-600 text-white hover:bg-emerald-600/90 dark:bg-emerald-700 dark:hover:bg-emerald-700/90",
  edit: "border-transparent bg-amber-500 text-white hover:bg-amber-500/90 dark:bg-amber-600 dark:hover:bg-amber-600/90",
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
      className={cn(statusStyles[status])}
    >
      {status === "completed" ? <BadgeIcon icon={CheckIcon} /> : null}
      {formatClassStatus(status)}
    </Badge>
  )
}

export function PaidBadge() {
  return (
    <Badge variant="secondary" className={cn(classActionStyles.paid)}>
      <BadgeIcon icon={EuroIcon} />
      Paid
    </Badge>
  )
}
