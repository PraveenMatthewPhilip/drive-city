type DetailFieldProps = {
  label: string
  value: React.ReactNode
}

export function DetailField({ label, value }: DetailFieldProps) {
  return (
    <div className="space-y-1">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium">{value}</dd>
    </div>
  )
}

type DetailSectionProps = {
  title: string
  children: React.ReactNode
}

export function DetailSection({ title, children }: DetailSectionProps) {
  return (
    <section className="space-y-4">
      <h2 className="font-heading text-lg font-medium">{title}</h2>
      <dl className="grid gap-4 rounded-2xl border border-border p-4 sm:grid-cols-2 lg:grid-cols-3">
        {children}
      </dl>
    </section>
  )
}
