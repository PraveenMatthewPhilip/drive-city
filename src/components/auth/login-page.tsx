import { useState } from "react"

import { LoginForm } from "@/components/auth/login-form"
import { ThemeSwitcher } from "@/components/theme-switcher"
import {
  authenticate,
  DRIVE_CITY_LOGO_URL,
  saveAuthSession,
  type AuthSession,
} from "@/lib/auth"
import type { Admin, Instructor } from "@/types/people"

type LoginPageProps = {
  instructors: Instructor[]
  admins: Admin[]
  onLogin: (session: AuthSession) => void
}

export function LoginPage({ instructors, admins, onLogin }: LoginPageProps) {
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (loginId: string, password: string) => {
    const session = authenticate(loginId, password, instructors, admins)

    if (!session) {
      setError("Invalid login ID or password.")
      return
    }

    setError(null)
    saveAuthSession(session)
    onLogin(session)
  }

  return (
    <div className="relative flex min-h-svh w-full flex-col bg-background">
      <div className="absolute top-4 right-4">
        <ThemeSwitcher />
      </div>

      <div className="flex flex-1 items-center justify-center p-6 md:p-10">
        <div className="flex w-full max-w-sm flex-col gap-8">
          <img
            src={DRIVE_CITY_LOGO_URL}
            alt="Drive City"
            className="mx-auto h-auto w-full max-w-[280px] object-contain"
          />

          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <LoginForm onSubmit={handleSubmit} error={error} />
          </div>
        </div>
      </div>
    </div>
  )
}
