import { DriveCityLogo } from "@/components/drive-city-logo"
import { cn } from "@/lib/utils"
import { ThemeSwitcher } from "@/components/theme-switcher"
import { UserMenu } from "@/components/user-menu"
import type { AuthSession } from "@/lib/auth"

export type NavItem = "calendar" | "students"

const navItems: { id: NavItem; label: string }[] = [
  { id: "calendar", label: "Calendar" },
  { id: "students", label: "Students" },
]

type AppNavbarProps = {
  activeItem: NavItem
  session: AuthSession
  onNavigate: (item: NavItem) => void
  onMyProfile: () => void
  onAccounts?: () => void
  onSettings?: () => void
  onSignOut: () => void
  hideNavItems?: boolean
}

export function AppNavbar({
  activeItem,
  session,
  onNavigate,
  onMyProfile,
  onAccounts,
  onSettings,
  onSignOut,
  hideNavItems = false,
}: AppNavbarProps) {
  return (
    <header className="border-b border-border bg-background">
      <div className={cn(
        "mx-auto h-14 max-w-7xl items-center px-4",
        hideNavItems ? "grid grid-cols-[1fr_auto] items-center" : "grid grid-cols-[1fr_auto_1fr]"
      )}>
        <DriveCityLogo
          className={hideNavItems ? "justify-self-center" : "justify-self-start"}
          imageClassName="h-12 w-auto"
          onClick={() => onNavigate("calendar")}
        />

        {!hideNavItems && (
          <nav className="flex items-center gap-1 justify-self-center">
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
        )}

        <div className={cn("flex items-center gap-2", hideNavItems ? "justify-self-end" : "justify-self-end")}>
          <ThemeSwitcher />
          <UserMenu
            session={session}
            onMyProfile={onMyProfile}
            onAccounts={onAccounts}
            onSettings={onSettings}
            onSignOut={onSignOut}
          />
        </div>
      </div>
    </header>
  )
}
