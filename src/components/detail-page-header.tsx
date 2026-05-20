import { Button } from "@/components/ui/button"
import { ArrowLeftIcon } from "lucide-react"

type DetailPageHeaderProps = {
  title: string
  description?: string
  onBack: () => void
}

export function DetailPageHeader({
  title,
  description,
  onBack,
}: DetailPageHeaderProps) {
  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2">
        <ArrowLeftIcon />
        Back
      </Button>
      <div className="space-y-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          {title}
        </h1>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
    </div>
  )
}
