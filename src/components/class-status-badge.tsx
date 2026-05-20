import { Badge } from "@/components/ui/badge"
import { formatClassStatus } from "@/lib/format"
import type { ClassStatus } from "@/types/classes"

const statusVariants: Record<
  ClassStatus,
  "default" | "secondary" | "outline"
> = {
  scheduled: "default",
  completed: "secondary",
  cancelled: "outline",
}

type ClassStatusBadgeProps = {
  status: ClassStatus
}

export function ClassStatusBadge({ status }: ClassStatusBadgeProps) {
  return (
    <Badge variant={statusVariants[status]}>
      {formatClassStatus(status)}
    </Badge>
  )
}
