import {
  DRIVE_CITY_DARK_LOGO_URL,
  DRIVE_CITY_LIGHT_LOGO_URL,
} from "@/lib/auth"
import { cn } from "@/lib/utils"

type DriveCityLogoProps = {
  className?: string
  imageClassName?: string
}

export function DriveCityLogo({
  className,
  imageClassName,
}: DriveCityLogoProps) {
  return (
    <div className={cn("shrink-0", className)}>
      <img
        src={DRIVE_CITY_LIGHT_LOGO_URL}
        alt="Drive City"
        className={cn("object-contain dark:hidden", imageClassName)}
      />
      <img
        src={DRIVE_CITY_DARK_LOGO_URL}
        alt="Drive City"
        className={cn("hidden object-contain dark:block", imageClassName)}
      />
    </div>
  )
}
