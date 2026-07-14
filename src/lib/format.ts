import { DEFAULT_LICENSE_TYPES } from "@/lib/license-types"
import type { LicenseTypeOption } from "@/types/people"

export function formatDate(dateString: string) {
  return new Intl.DateTimeFormat("de-DE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(dateString))
}

export function formatDateRange(startDate: string, endDate: string) {
  if (startDate === endDate) {
    return formatDate(startDate)
  }

  return `${formatDate(startDate)} – ${formatDate(endDate)}`
}

export function formatRegistrationType(type: "new" | "conversion") {
  return type === "new" ? "New" : "Conversion"
}

export function formatLicenseType(
  type: string,
  licenseTypes: LicenseTypeOption[] = DEFAULT_LICENSE_TYPES
) {
  return licenseTypes.find((licenseType) => licenseType.id === type)?.label ?? type
}

export function formatStatus(status: "active" | "inactive" | "passed") {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

export function formatClassStatus(
  status: "scheduled" | "completed" | "cancelled"
) {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

export function formatVehicleType(type: "manual" | "automatic") {
  return type === "manual" ? "Manual" : "Automatic"
}

export function formatLessonClassType(
  type:
    | "nachfahrt"
    | "autobahnfahrt"
    | "uberlandfahrt"
    | "fahruebungsstunde"
    | "manual"
    | "pruefung"
    | "theory"
    | "custom"
) {
  const labels = {
    nachfahrt: "Nachfahrt",
    autobahnfahrt: "Autobahnfahrt",
    uberlandfahrt: "Überlandfahrt",
    fahruebungsstunde: "Fahrübungstunde",
    manual: "Manual gear",
    pruefung: "Prüfung",
    theory: "Theory",
    custom: "Custom",
  }

  return labels[type]
}

export function formatTimeRange(startTime: string, endTime: string) {
  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":").map(Number)
    return new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date(2000, 0, 1, hours, minutes))
  }

  return `${formatTime(startTime)} – ${formatTime(endTime)}`
}
