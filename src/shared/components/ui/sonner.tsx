"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon, Check } from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: (
          <Check className="size-4 text-emerald-600 dark:text-emerald-400" />
        ),
        info: (
          <InfoIcon className="size-4" />
        ),
        warning: (
          <TriangleAlertIcon className="size-4" />
        ),
        error: (
          <OctagonXIcon className="size-4 text-red-600 dark:text-red-400" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast !rounded-none border-l-4 px-4 py-3 shadow-lg backdrop-blur-md",
          title: "font-semibold tracking-tight",
          description: "text-sm opacity-80",
          success:
            " !bg-gray-800 !text-white  dark:!border-emerald-800 dark:!border-l-emerald-400 dark:!bg-emerald-950 dark:!text-emerald-100",
          error:
            "!border-red-200 !border-l-red-500 !bg-red-50 !text-red-950 shadow-red-950/5 dark:!border-red-800 dark:!border-l-red-400 dark:!bg-red-950 dark:!text-red-100",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
