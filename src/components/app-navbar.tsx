import { cn } from "@/lib/utils"
import { ThemeSwitcher } from "@/components/theme-switcher"
import { UserMenu } from "@/components/user-menu"

export type NavItem = "calendar" | "students"

const navItems: { id: NavItem; label: string }[] = [
  { id: "calendar", label: "Calendar" },
  { id: "students", label: "Students" },
]

type AppNavbarProps = {
  activeItem: NavItem
  onNavigate: (item: NavItem) => void
  onMyProfile: () => void
  onAccounts?: () => void
  onSignOut: () => void
}

export function AppNavbar({
  activeItem,
  onNavigate,
  onMyProfile,
  onAccounts,
  onSignOut,
}: AppNavbarProps) {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-6">
        <nav className="flex items-center gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={cn(
                "rounded-xl px-4 py-2 text-sm font-medium transition-colors",
                activeItem === item.id
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              )}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeSwitcher />
          <UserMenu
            onMyProfile={onMyProfile}
            onAccounts={onAccounts}
            onSignOut={onSignOut}
          />
        </div>
      </div>
    </header>
  )
}
