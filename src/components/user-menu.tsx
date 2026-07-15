import type { AuthSession } from "@/lib/auth"
import { useTranslation } from "@/lib/i18n"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

type UserMenuProps = {
  session: AuthSession
  onMyProfile: () => void
  onAccounts?: () => void
  onSettings?: () => void
  onSignOut: () => void
}

export function UserMenu({ session, onMyProfile, onAccounts, onSettings, onSignOut }: UserMenuProps) {
  const { t } = useTranslation()
  const initials = `${session.firstName.charAt(0)}${session.lastName.charAt(0)}`.toUpperCase()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        aria-label="Open user menu"
      >
        <Avatar size="default">
          {session.photoUrl ? (
            <AvatarImage src={session.photoUrl} alt="User avatar" />
          ) : null}
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="min-w-40">
        <DropdownMenuItem onClick={onMyProfile}>{t("menu.myProfile")}</DropdownMenuItem>
        {onSettings ? (
          <DropdownMenuItem onClick={onSettings}>{t("menu.settings")}</DropdownMenuItem>
        ) : null}
        {onAccounts ? (
          <DropdownMenuItem onClick={onAccounts}>{t("menu.accounts")}</DropdownMenuItem>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onSignOut}>{t("menu.signOut")}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
