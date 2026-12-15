import { Toaster as Sonner } from "sonner"
import { useTranslation } from "@/lib/i18n"

type ToasterProps = React.ComponentProps<typeof Sonner>

const Toaster = ({ ...props }: ToasterProps) => {
  const { ui } = useTranslation().translations
  return (
    <Sonner
      theme="system"
      className="toaster group"
      containerAriaLabel={ui.messages.notifications}
      toastOptions={{
        closeButtonAriaLabel: ui.buttons.close,
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-muted-foreground",
          actionButton:
            "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton:
            "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
