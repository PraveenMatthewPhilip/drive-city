import { useEffect, useMemo, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { CheckIcon, XIcon } from "lucide-react"

export type PersonLike = {
  id: string
  firstName: string
  lastName: string
}

type PersonAutocompleteProps<T extends PersonLike> = {
  items: T[]
  value: string
  onChange: (id: string) => void
  label: string
  inputId: string
  placeholder: string
  emptyMessage?: string
  required?: boolean
  clearValue?: string
  className?: string
  allOption?: { value: string; label: string }
  layout?: "stacked" | "inline"
  inputClassName?: string
  inputWrapperClassName?: string
  clearQueryOnOpen?: boolean
}

function getPersonLabel(person: PersonLike) {
  return `${person.firstName} ${person.lastName}`
}

function sortByName<T extends PersonLike>(people: T[]) {
  return [...people].sort((a, b) =>
    getPersonLabel(a).localeCompare(getPersonLabel(b))
  )
}

export function PersonAutocomplete<T extends PersonLike>({
  items,
  value,
  onChange,
  label,
  inputId,
  placeholder,
  emptyMessage = "No results found.",
  required,
  clearValue = "",
  className,
  allOption,
  layout = "stacked",
  inputClassName,
  inputWrapperClassName,
  clearQueryOnOpen = false,
}: PersonAutocompleteProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")

  const sortedItems = useMemo(() => sortByName(items), [items])
  const isAllSelected = allOption ? value === allOption.value : false
  const selectedItem = isAllSelected
    ? undefined
    : sortedItems.find((item) => item.id === value)

  useEffect(() => {
    if (open) {
      return
    }

    if (selectedItem) {
      setQuery(getPersonLabel(selectedItem))
      return
    }

    if (isAllSelected || value === clearValue) {
      setQuery("")
    }
  }, [open, selectedItem, isAllSelected, value, clearValue])

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    if (!normalizedQuery) {
      return sortedItems
    }

    return sortedItems.filter((item) =>
      getPersonLabel(item).toLowerCase().includes(normalizedQuery)
    )
  }, [query, sortedItems])

  const showAllOption =
    allOption &&
    allOption.label.toLowerCase().includes(query.trim().toLowerCase())

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false)
        if (selectedItem) {
          setQuery(getPersonLabel(selectedItem))
        } else if (isAllSelected || value === clearValue) {
          setQuery("")
        }
      }
    }

    document.addEventListener("mousedown", handlePointerDown)
    return () => document.removeEventListener("mousedown", handlePointerDown)
  }, [selectedItem, isAllSelected, value, clearValue])

  const handleClear = () => {
    onChange(allOption?.value ?? clearValue)
    setQuery("")
    setOpen(false)
  }

  const showClearButton = Boolean(query.trim() || selectedItem)
  const isInline = layout === "inline"

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative",
        isInline ? "min-w-0 flex-1" : "grid gap-2",
        className
      )}
    >
      <Label htmlFor={inputId} className={cn(isInline && "sr-only")}>
        {label}
      </Label>
      <div
        className={cn(
          "relative w-full min-w-0",
          inputWrapperClassName,
          !inputWrapperClassName && !isInline && "w-52"
        )}
      >
        <Input
          id={inputId}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setOpen(true)
            if (!event.target.value.trim()) {
              handleClear()
            }
          }}
          onFocus={() => {
            if (clearQueryOnOpen) {
              setQuery("")
            }
            setOpen(true)
          }}
          placeholder={placeholder}
          autoComplete="off"
          required={required && !value}
          className={cn("w-full pr-9", inputClassName)}
        />

        {showClearButton ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground"
            aria-label={`Clear ${label}`}
            onMouseDown={(event) => event.preventDefault()}
            onClick={handleClear}
          >
            <XIcon />
          </Button>
        ) : null}
      </div>

      {open ? (
        <div className="absolute top-full z-50 mt-1 max-h-48 w-full overflow-y-auto rounded-2xl border border-border bg-popover p-1 shadow-2xl ring-1 ring-foreground/5">
          {showAllOption ? (
            <button
              type="button"
              className={cn(
                "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground",
                isAllSelected && "bg-accent text-accent-foreground"
              )}
              onClick={handleClear}
            >
              <span>{allOption!.label}</span>
              {isAllSelected ? <CheckIcon className="size-4" /> : null}
            </button>
          ) : null}

          {filteredItems.length === 0 && !showAllOption ? (
            <p className="px-3 py-2 text-sm text-muted-foreground">
              {emptyMessage}
            </p>
          ) : (
            filteredItems.map((item) => {
              const itemLabel = getPersonLabel(item)
              const isSelected = item.id === value

              return (
                <button
                  key={item.id}
                  type="button"
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground",
                    isSelected && "bg-accent text-accent-foreground"
                  )}
                  onClick={() => {
                    onChange(item.id)
                    setQuery(itemLabel)
                    setOpen(false)
                  }}
                >
                  <span>{itemLabel}</span>
                  {isSelected ? <CheckIcon className="size-4" /> : null}
                </button>
              )
            })
          )}
        </div>
      ) : null}
    </div>
  )
}
