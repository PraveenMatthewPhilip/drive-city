import { DEFAULT_LICENSE_TYPES } from "@/lib/license-types"
import type { Locale } from "@/lib/i18n/types"
import { de } from "@/lib/i18n/de"
import { en } from "@/lib/i18n/en"
import type { LicenseTypeOption } from "@/types/people"

const translations = { de, en } as const

export function formatDate(dateString: string, locale: Locale = "de") {
  const intlLocale = locale === "de" ? "de-DE" : "en-US"
  return new Intl.DateTimeFormat(intlLocale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(dateString))
}

export function formatDateRange(startDate: string, endDate: string, locale: Locale = "de") {
  if (startDate === endDate) {
    return formatDate(startDate, locale)
  }

  return `${formatDate(startDate, locale)} – ${formatDate(endDate, locale)}`
}

export function formatRegistrationType(type: "new" | "conversion", locale: Locale = "de") {
  const t = translations[locale]
  return type === "new" ? t["registrationType.new"] : t["registrationType.conversion"]
}

export function formatLicenseType(
  type: string,
  licenseTypes: LicenseTypeOption[] = DEFAULT_LICENSE_TYPES
) {
  return licenseTypes.find((licenseType) => licenseType.id === type)?.label ?? type
}

export function formatStatus(status: "active" | "inactive" | "passed", locale: Locale = "de") {
  const t = translations[locale]
  const key = `status.${status}` as keyof typeof t
  return t[key]
}

export function formatClassStatus(
  status: "scheduled" | "completed" | "cancelled",
  locale: Locale = "de"
) {
  const t = translations[locale]
  const key = `status.${status}` as keyof typeof t
  return t[key]
}

export function formatVehicleType(type: "manual" | "automatic", locale: Locale = "de") {
  const t = translations[locale]
  return type === "manual" ? t["vehicleType.manual"] : t["vehicleType.automatic"]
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
    | "custom",
  locale: Locale = "de"
) {
  const t = translations[locale]
  const key = `classType.${type}` as keyof typeof t
  return t[key]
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
