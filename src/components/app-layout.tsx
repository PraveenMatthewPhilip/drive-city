import { AppNavbar, type NavItem } from "@/components/app-navbar"
import type { AuthSession } from "@/lib/auth"

type AppLayoutProps = {
  activeItem: NavItem
  session: AuthSession
  onNavigate: (item: NavItem) => void
  onMyProfile: () => void
  onAccounts?: () => void
  onSignOut: () => void
  children: (activeItem: NavItem) => React.ReactNode
}

export function AppLayout({
  activeItem,
  session,
  onNavigate,
  onMyProfile,
  onAccounts,
  onSignOut,
  children,
}: AppLayoutProps) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <AppNavbar
        activeItem={activeItem}
        session={session}
        onNavigate={onNavigate}
        onMyProfile={onMyProfile}
        onAccounts={onAccounts}
        onSignOut={onSignOut}
      />
      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">
        {children(activeItem)}
      </main>
    </div>
  )
}

export type { NavItem }
