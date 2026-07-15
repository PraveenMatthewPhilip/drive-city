import { useState } from "react"

import { DriveCityLogo } from "@/components/drive-city-logo"
import { LanguageSwitcher } from "@/components/language-switcher"
import { LoginForm } from "@/components/auth/login-form"
import { ThemeSwitcher } from "@/components/theme-switcher"
import { api } from "@/lib/api"
import {
  saveAuthSession,
  type AuthSession,
} from "@/lib/auth"
import { useTranslation } from "@/lib/i18n"

type LoginPageProps = {
  onLogin: (session: AuthSession) => void
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const { t } = useTranslation()
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (loginId: string, password: string) => {
    try {
      const session = await api.login(loginId, password)

      setError(null)
      saveAuthSession(session)
      onLogin(session)
    } catch {
      setError(t("auth.invalidCredentials"))
    }
  }

  return (
    <div className="relative grid min-h-svh w-full place-items-center bg-background p-6 md:p-10">
      <div className="absolute top-4 right-4 flex items-center gap-2">
        <LanguageSwitcher />
        <ThemeSwitcher />
      </div>

      <div className="flex w-full max-w-sm flex-col items-center">
        <div className="flex w-full flex-col items-center gap-2 rounded-2xl border border-border bg-card p-6 shadow-sm">
          <DriveCityLogo imageClassName="h-auto max-h-16 w-auto max-w-[200px]" />
          <LoginForm
            className="w-full max-w-[344px]"
            onSubmit={handleSubmit}
            error={error}
          />
        </div>
      </div>
    </div>
  )
}
