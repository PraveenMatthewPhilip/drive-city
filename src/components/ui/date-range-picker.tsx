"use client"

import { useMemo, useState } from "react"
import { CalendarIcon } from "lucide-react"
import type { DateRange } from "react-day-picker"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { parseDateKey, toDateKey } from "@/lib/calendar"
import { useFormat } from "@/lib/hooks/use-format"
import { cn } from "@/lib/utils"

type DateRangePickerProps = {
  startDate: string
  endDate: string
  onChange: (range: { startDate: string; endDate: string }) => void
  className?: string
  disabled?: boolean
  id?: string
  placeholder?: string
}

export function DateRangePicker({
  startDate,
  endDate,
  onChange,
  className,
  disabled = false,
  id,
  placeholder = "Pick a date range",
}: DateRangePickerProps) {
  const { formatDateRange } = useFormat()
  const [open, setOpen] = useState(false)

  const selectedRange = useMemo((): DateRange | undefined => {
    if (!startDate) {
      return undefined
    }

    return {
      from: parseDateKey(startDate),
      to: endDate ? parseDateKey(endDate) : parseDateKey(startDate),
    }
  }, [startDate, endDate])

  const label = startDate
    ? formatDateRange(startDate, endDate || startDate)
    : placeholder

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        disabled={disabled}
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            className={cn(
              "w-full justify-start gap-2 text-left font-normal",
              !startDate && "text-muted-foreground",
              className
            )}
          />
        }
      >
        <CalendarIcon className="size-4 shrink-0" />
        <span className="truncate">{label}</span>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="range"
          defaultMonth={selectedRange?.from}
          selected={selectedRange}
          onSelect={(range) => {
            if (!range?.from) {
              return
            }

            const nextStartDate = toDateKey(range.from)
            const nextEndDate = range.to ? toDateKey(range.to) : nextStartDate

            onChange({
              startDate: nextStartDate,
              endDate: nextEndDate,
            })

            if (range.to) {
              setOpen(false)
            }
          }}
          numberOfMonths={2}
        />
      </PopoverContent>
    </Popover>
  )
}
