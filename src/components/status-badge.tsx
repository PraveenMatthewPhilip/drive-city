import { Badge } from "@/components/ui/badge"
import { useFormat } from "@/lib/hooks/use-format"
import type { PersonStatus } from "@/types/people"

const statusVariants: Record<
  PersonStatus,
  "default" | "success" | "outline"
> = {
  active: "default",
  passed: "success",
  inactive: "outline",
}

type StatusBadgeProps = {
  status: PersonStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const { formatStatus } = useFormat()
  return (
    <Badge variant={statusVariants[status]}>{formatStatus(status)}</Badge>
  )
}
