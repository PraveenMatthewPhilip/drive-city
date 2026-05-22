import * as React from "react"
import { Button } from "@/components/ui/button"
import { ArrowLeftIcon, ChevronDownIcon, ChevronUpIcon } from "lucide-react"

type DetailPageHeaderProps = {
  title: string
  description?: string
  onBack: () => void
  collapsible?: boolean
  defaultOpen?: boolean
  onToggle?: (open: boolean) => void
  children?: React.ReactNode
}

export function DetailPageHeader({
  title,
  description,
  onBack,
  collapsible = false,
  defaultOpen = true,
  onToggle,
  children,
}: DetailPageHeaderProps) {
  const [isOpen, setIsOpen] = React.useState(defaultOpen)

  const handleToggle = () => {
    const newState = !isOpen
    setIsOpen(newState)
    onToggle?.(newState)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-4 flex-1">
          <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2">
            <ArrowLeftIcon />
            Back
          </Button>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="font-heading text-2xl font-semibold tracking-tight">
                {title}
              </h1>
              {children && <div className="flex items-center">{children}</div>}
              {collapsible && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleToggle}
                  aria-label={isOpen ? "Collapse" : "Expand"}
                >
                  {isOpen ? <ChevronUpIcon className="size-4" /> : <ChevronDownIcon className="size-4" />}
                </Button>
              )}
            </div>
            {description ? (
              <p className="text-sm text-muted-foreground">{description}</p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
