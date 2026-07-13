import { cn } from "@/lib/utils"

type DriveCityLogoProps = {
  className?: string
  imageClassName?: string
  onClick?: () => void
}

export function DriveCityLogo({
  className,
  imageClassName,
  onClick,
}: DriveCityLogoProps) {
  return (
    <div
      className={cn("inline-flex shrink-0 cursor-pointer items-center", className)}
      onClick={onClick}
    >
      <span
        aria-label="Drive City"
        className={cn(
          "font-heading text-[2.75rem] leading-none font-extrabold tracking-normal text-foreground",
          imageClassName
        )}
      >
        DC
      </span>
    </div>
  )
}
