export const POPULAR_INSTRUCTOR_COLORS = [
  "#6366f1",
  "#ec4899",
  "#f59e0b",
  "#f43f5e",
  "#0ea5e9",
  "#8b5cf6",
  "#64748b",
] as const

export type InstructorColorSource = "preset" | "custom"

export function isPopularInstructorColor(color: string) {
  return POPULAR_INSTRUCTOR_COLORS.includes(
    color.toLowerCase() as (typeof POPULAR_INSTRUCTOR_COLORS)[number],
  )
}
