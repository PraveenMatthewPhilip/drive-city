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
  const iconSize = compact ? 13 : 16

  return (
    <span
      title={label}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-md",
        colorClassName,
        compact ? "size-4" : "size-5"
      )}
    >
      {iconNode ? (
        <Icon
          iconNode={iconNode}
          size={iconSize}
          aria-hidden
          strokeWidth={2.5}
        />
      ) : LucideIconComponent ? (
        <LucideIconComponent
          className={compact ? "size-3.5" : "size-4"}
          aria-hidden
          strokeWidth={2.5}
        />
      ) : null}
    </span>
  )
}

export const classTypeColors: Record<LessonClassType, string> = {
  fahruebungsstunde: "bg-blue-500/15 text-blue-600",
  nachfahrt: "bg-indigo-500/15 text-indigo-600",
  autobahnfahrt: "bg-orange-500/15 text-orange-600",
  uberlandfahrt: "bg-emerald-500/15 text-emerald-600",
  manual: "bg-slate-500/15 text-slate-600",
  pruefung: "bg-teal-500/15 text-teal-600",
  theory: "bg-amber-500/15 text-amber-600",
  custom: "bg-gray-500/15 text-gray-600",
}

export const manualVehicleColor = "bg-violet-500/15 text-violet-600"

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
      key={`${uniqueKey || "default"}-${classType}`}
      label={formatLessonClassType(classType)}
      icon={classTypeIcons[classType]}
      colorClassName={classTypeColors[classType]}
      compact={compact}
    />
  )

  if (vehicleType === "manual") {
    badges.push(
      <ColoredIconBadge
        key={`${uniqueKey || "default"}-manual`}
        label={formatVehicleType(vehicleType)}
        iconNode={gearbox}
        colorClassName={manualVehicleColor}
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
