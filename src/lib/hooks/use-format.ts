import { useLocale } from "@/lib/i18n"
import {
  formatDate as _formatDate,
  formatDateRange as _formatDateRange,
  formatRegistrationType as _formatRegistrationType,
  formatStatus as _formatStatus,
  formatClassStatus as _formatClassStatus,
  formatVehicleType as _formatVehicleType,
  formatLessonClassType as _formatLessonClassType,
} from "@/lib/format"

export function useFormat() {
  const locale = useLocale()

  return {
    formatDate: (dateString: string) => _formatDate(dateString, locale),
    formatDateRange: (startDate: string, endDate: string) =>
      _formatDateRange(startDate, endDate, locale),
    formatRegistrationType: (type: "new" | "conversion") =>
      _formatRegistrationType(type, locale),
    formatStatus: (status: "active" | "inactive" | "passed") =>
      _formatStatus(status, locale),
    formatClassStatus: (status: "scheduled" | "completed" | "cancelled") =>
      _formatClassStatus(status, locale),
    formatVehicleType: (type: "manual" | "automatic") =>
      _formatVehicleType(type, locale),
    formatLessonClassType: (
      type:
        | "nachfahrt"
        | "autobahnfahrt"
        | "uberlandfahrt"
        | "fahruebungsstunde"
        | "manual"
        | "pruefung"
        | "theory"
        | "custom"
    ) => _formatLessonClassType(type, locale),
  }
}
