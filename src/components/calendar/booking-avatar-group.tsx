import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

type InstructorAvatarProps = {
  instructorId: string
  instructorName: string
  instructorInitials: string
  photoUrl?: string
  compact?: boolean
  className?: string
}

export function InstructorAvatar({
  instructorId,
  instructorName,
  instructorInitials,
  photoUrl,
  compact = false,
  className,
}: InstructorAvatarProps) {
  return (
    <Avatar
      size="sm"
      title={instructorName}
      aria-label={instructorName}
      className={cn(compact ? "!size-5" : "!size-6", className)}
    >
      {photoUrl ? (
        <AvatarImage src={photoUrl} alt={instructorName} />
      ) : null}
      <AvatarFallback
        className={cn(
          compact
            ? "text-[9px] font-semibold p-[2px]"
            : "text-[10px] font-semibold p-[3px]",
        )}
      >
        {instructorInitials}
      </AvatarFallback>
    </Avatar>
  )
}
