import { ContextMenu } from "@base-ui/react/context-menu"
import { useTranslation } from "@/lib/i18n"
import { CopyIcon } from "lucide-react"
import { isValidElement, type ReactElement } from "react"

type BookingContextMenuProps = {
  children: ReactElement
  onDuplicate: () => void
}

const menuPopupClassName =
  "z-50 max-h-(--available-height) min-w-40 origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-2xl bg-popover p-1 text-popover-foreground shadow-2xl ring-1 ring-foreground/5 duration-100 outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:overflow-hidden data-closed:fade-out-0 data-closed:zoom-out-95"

const menuItemClassName =
  "relative flex w-full cursor-default items-center gap-2.5 rounded-xl px-3 py-2 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"

export function BookingContextMenu({
  children,
  onDuplicate,
}: BookingContextMenuProps) {
  const { t } = useTranslation()

  if (!isValidElement(children)) {
    return children
  }

  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger render={children} />
      <ContextMenu.Portal>
        <ContextMenu.Positioner className="isolate z-50 outline-none">
          <ContextMenu.Popup className={menuPopupClassName}>
            <ContextMenu.Item
              className={menuItemClassName}
              onClick={onDuplicate}
            >
              <CopyIcon />
              {t("calendar.duplicateClass")}
            </ContextMenu.Item>
          </ContextMenu.Popup>
        </ContextMenu.Positioner>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  )
}
