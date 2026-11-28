import {
  SiAlertCircle,
  SiAlertTriangle,
  SiCheckCircle,
  SiInfoCircle,
  SiLightbulb,
  SiSparkle,
} from "stera-icons"

import {
  Callout as CalloutRoot,
  CalloutContent,
  CalloutDescription,
  CalloutTitle,
} from "@/components/ui/callout"

const icons = {
  default: SiInfoCircle,
  brand: SiLightbulb,
  accent: SiSparkle,
  success: SiCheckCircle,
  warning: SiAlertTriangle,
  danger: SiAlertCircle,
} as const

type CalloutProps = {
  title?: React.ReactNode
  variant?: keyof typeof icons
  children?: React.ReactNode
}

export function Callout({
  title,
  variant = "default",
  children,
}: CalloutProps) {
  const Icon = icons[variant]
  return (
    <CalloutRoot variant={variant} className="my-2">
      <Icon className="mt-0.5" />
      <CalloutContent>
        {title ? <CalloutTitle>{title}</CalloutTitle> : null}
        {children ? (
          <CalloutDescription className="[&_code]:st-mono-sm [&>p+p]:mt-2">
            {children}
          </CalloutDescription>
        ) : null}
      </CalloutContent>
    </CalloutRoot>
  )
}
