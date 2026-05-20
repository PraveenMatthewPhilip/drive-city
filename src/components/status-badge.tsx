import { Badge } from "@/components/ui/badge"
import { formatStatus } from "@/lib/format"
import type { PersonStatus } from "@/types/people"

const statusVariants: Record<
  PersonStatus,
  "default" | "secondary" | "outline"
> = {
  active: "default",
  pending: "secondary",
  inactive: "outline",
}

type StatusBadgeProps = {
  status: PersonStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <Badge variant={statusVariants[status]}>{formatStatus(status)}</Badge>
  )
}
