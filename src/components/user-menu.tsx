import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const avatarUrl =
  "https://api.dicebear.com/9.x/avataaars/svg?seed=drivecity&backgroundColor=b6e3f4"

type UserMenuProps = {
  onMyProfile: () => void
  onAccounts?: () => void
  onSignOut: () => void
}

export function UserMenu({ onMyProfile, onAccounts, onSignOut }: UserMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        aria-label="Open user menu"
      >
        <Avatar size="default">
          <AvatarImage src={avatarUrl} alt="User avatar" />
          <AvatarFallback>DC</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="min-w-40">
        <DropdownMenuItem onClick={onMyProfile}>My Profile</DropdownMenuItem>
        {onAccounts ? (
          <DropdownMenuItem onClick={onAccounts}>Accounts</DropdownMenuItem>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onSignOut}>Sign Out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
