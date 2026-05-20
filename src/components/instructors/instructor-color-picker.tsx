import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  POPULAR_INSTRUCTOR_COLORS,
  type InstructorColorSource,
} from "@/lib/instructor-colors"
import { cn } from "@/lib/utils"

type InstructorColorPickerProps = {
  color: string
  colorSource: InstructorColorSource
  onChange: (color: string, colorSource: InstructorColorSource) => void
}

export function InstructorColorPicker({
  color,
  colorSource,
  onChange,
}: InstructorColorPickerProps) {
  return (
    <div className="grid gap-2">
      <Label>Default color</Label>
      <div className="flex flex-wrap gap-2">
        {POPULAR_INSTRUCTOR_COLORS.map((presetColor) => {
          const isSelected =
            colorSource === "preset" && color === presetColor

          return (
            <button
              key={presetColor}
              type="button"
              aria-label={`Select ${presetColor}`}
              aria-pressed={isSelected}
              className={cn(
                "size-8 shrink-0 rounded-full ring-2 ring-offset-2 ring-offset-background transition-shadow",
                isSelected
                  ? "ring-foreground"
                  : "ring-transparent hover:ring-border",
              )}
              style={{ backgroundColor: presetColor }}
              onClick={() => onChange(presetColor, "preset")}
            />
          )
        })}
        <button
          type="button"
          aria-label="Custom color"
          aria-pressed={colorSource === "custom"}
          className={cn(
            "size-8 shrink-0 rounded-full ring-2 ring-offset-2 ring-offset-background transition-shadow",
            colorSource === "custom"
              ? "ring-foreground"
              : "ring-transparent hover:ring-border",
          )}
          style={{
            backgroundColor: colorSource === "custom" ? color : undefined,
            backgroundImage:
              colorSource === "custom"
                ? undefined
                : "conic-gradient(from 180deg, #ef4444, #f59e0b, #22c55e, #06b6d4, #3b82f6, #a855f7, #ef4444)",
          }}
          onClick={() => onChange(color, "custom")}
        />
      </div>
      {colorSource === "custom" ? (
        <Input
          type="color"
          value={color}
          onChange={(event) => onChange(event.target.value, "custom")}
          className="h-10 w-14 shrink-0 cursor-pointer p-1"
          aria-label="Custom color"
        />
      ) : null}
    </div>
  )
}
