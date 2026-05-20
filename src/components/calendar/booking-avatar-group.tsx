import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { getAvatarUrl } from "@/lib/avatars"
import { cn } from "@/lib/utils"

type InstructorAvatarProps = {
  instructorId: string
  instructorName: string
  instructorInitials: string
  compact?: boolean
  className?: string
}

export function InstructorAvatar({
  instructorId,
  instructorName,
  instructorInitials,
  compact = false,
  className,
}: InstructorAvatarProps) {
  return (
    <Avatar
      size="sm"
      title={instructorName}
      aria-label={instructorName}
      className={cn(compact ? "!size-4" : "!size-5", className)}
    >
      <AvatarImage
        src={getAvatarUrl(`instructor-${instructorId}`)}
        alt={instructorName}
      />
      <AvatarFallback className={compact ? "text-[8px]" : "text-[9px]"}>
        {instructorInitials}
      </AvatarFallback>
    </Avatar>
  )
}
