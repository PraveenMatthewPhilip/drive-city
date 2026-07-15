import { Badge } from "@/components/ui/badge"
import { useFormat } from "@/lib/hooks/use-format"
import { cn } from "@/lib/utils"
import type { ClassStatus } from "@/types/classes"
import { CheckIcon, EuroIcon, XIcon, type LucideIcon } from "lucide-react"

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
    "border-transparent bg-blue-600 text-white shadow-sm hover:bg-blue-600/90 hover:text-white",
  paid: "border-transparent bg-emerald-600 text-white shadow-sm hover:bg-emerald-600/90 hover:text-white",
  edit: "border-border bg-background hover:bg-accent hover:text-accent-foreground",
} as const

const statusStyles: Record<ClassStatus, string> = {
  scheduled: "bg-muted text-muted-foreground hover:bg-muted/80",
  completed: classActionStyles.completed,
  cancelled: "border-transparent bg-red-600 text-white shadow-sm hover:bg-red-600/90 hover:text-white",
}

type ClassStatusBadgeProps = {
  status: ClassStatus
  iconOnly?: boolean
}

export function ClassStatusBadge({ status, iconOnly = false }: ClassStatusBadgeProps) {
  const { formatClassStatus } = useFormat()
  if (iconOnly && status === "completed") {
    return (
      <Badge
        variant="secondary"
        className={cn(classActionStyles.completed, "shadow-none aspect-square p-1.5 rounded-full")}
      >
        <BadgeIcon icon={CheckIcon} />
      </Badge>
    )
  }

  return (
    <Badge
      variant={status === "cancelled" ? "outline" : "secondary"}
      className={cn(statusStyles[status], "gap-1.5 shadow-none pl-1.5 pr-2 py-0.5")}
    >
      {status === "completed" ? (
        <BadgeIcon icon={CheckIcon} />
      ) : status === "cancelled" ? (
        <BadgeIcon icon={XIcon} />
      ) : status === "scheduled" ? (
        <div className="h-1.5 w-1.5 rounded-full bg-foreground/50" />
      ) : null}
      {formatClassStatus(status)}
    </Badge>
  )
}

export function PaidBadge() {
  return (
    <Badge variant="secondary" className={cn(classActionStyles.paid, "shadow-none aspect-square p-1.5 rounded-full")}>
      <BadgeIcon icon={EuroIcon} />
    </Badge>
  )
}
