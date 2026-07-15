import type { ComponentProps } from "react"

import { gearbox } from "@lucide/lab"
import {
  BookOpenIcon,
  CarFrontIcon,
  CircleHelpIcon,
  ClipboardCheckIcon,
  Cog,
  Icon,
  MapIcon,
  MoonIcon,
  RoadIcon,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { useFormat } from "@/lib/hooks/use-format"
import type { LessonClassType, VehicleType } from "@/types/classes"

type LabIconNode = ComponentProps<typeof Icon>["iconNode"]

type BookingTypeIconsProps = {
  classType: LessonClassType
  vehicleType: VehicleType
  compact?: boolean
  className?: string
  uniqueKey?: string
}

type ColoredIconBadgeProps = {
  label: string
  icon?: LucideIcon
  iconNode?: LabIconNode
  colorClassName: string
  compact?: boolean
}

type InstructorInitialsBadgeProps = {
  initials: string
  name: string
  compact?: boolean
}

export function InstructorInitialsBadge({
  initials,
  name,
  compact = false,
}: InstructorInitialsBadgeProps) {
  return (
    <span
      title={name}
      aria-label={name}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-md bg-card font-semibold text-foreground shadow-sm ring-1 ring-border",
        compact ? "size-4 text-[8px]" : "size-5 text-[9px]"
      )}
    >
      {initials}
    </span>
  )
}

export function ColoredIconBadge({
  label,
  icon: LucideIconComponent,
  iconNode,
  colorClassName,
  compact = false,
}: ColoredIconBadgeProps) {
  const iconSize = compact ? 10 : 12

  return (
    <span
      title={label}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full shadow-sm ring-1 ring-border",
        colorClassName,
        compact ? "size-4" : "size-5"
      )}
    >
      {iconNode ? (
        <Icon
          iconNode={iconNode}
          size={iconSize}
          aria-hidden
          strokeWidth={2.25}
        />
      ) : LucideIconComponent ? (
        <LucideIconComponent
          className={compact ? "size-2.5" : "size-3"}
          aria-hidden
          strokeWidth={2.25}
        />
      ) : null}
    </span>
  )
}

export function BookingTypeIcons({
  classType,
  vehicleType,
  compact = false,
  className,
  uniqueKey,
}: BookingTypeIconsProps) {
  const { formatLessonClassType, formatVehicleType } = useFormat()
  const badges = []

  const classTypeIcons: Record<LessonClassType, LucideIcon> = {
    nachfahrt: MoonIcon,
    autobahnfahrt: RoadIcon,
    uberlandfahrt: MapIcon,
    fahruebungsstunde: CarFrontIcon,
    manual: Cog,
    pruefung: ClipboardCheckIcon,
    theory: BookOpenIcon,
    custom: CircleHelpIcon,
  }

  badges.push(
    <ColoredIconBadge
      key={`${uniqueKey || 'default'}-${classType}`}
      label={formatLessonClassType(classType)}
      icon={classTypeIcons[classType]}
      colorClassName="bg-amber-600 text-white"
      compact={compact}
    />
  )

  if (vehicleType === "manual") {
    badges.push(
      <ColoredIconBadge
        key={`${uniqueKey || 'default'}-manual`}
        label={formatVehicleType(vehicleType)}
        iconNode={gearbox}
        colorClassName="bg-violet-600 text-white"
        compact={compact}
      />
    )
  }

  if (badges.length === 0) {
    return null
  }

  return (
    <div
      className={cn(
        "flex shrink-0 items-center",
        compact ? "gap-0.5" : "gap-1",
        className
      )}
      aria-label={`${formatLessonClassType(classType)}, ${formatVehicleType(vehicleType)}`}
    >
      {badges}
    </div>
  )
}
