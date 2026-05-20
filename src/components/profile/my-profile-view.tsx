import { DetailPageHeader } from "@/components/detail-page-header"
import { DetailField, DetailSection } from "@/components/detail-section"
import { StatusBadge } from "@/components/status-badge"
import type { AuthSession } from "@/lib/auth"

type MyProfileViewProps = {
  session: AuthSession
  onBack: () => void
}

export function MyProfileView({ session, onBack }: MyProfileViewProps) {
  return (
    <div className="space-y-8">
      <DetailPageHeader
        title="My Profile"
        description="Your account details and sign-in information."
        onBack={onBack}
      />

      <DetailSection title="Profile details">
        <DetailField label="First name" value={session.firstName} />
        <DetailField label="Last name" value={session.lastName} />
        <DetailField label="Login ID" value={session.loginId} />
        <DetailField
          label="Account type"
          value={session.accountType === "admin" ? "Admin" : "Instructor"}
        />
        <DetailField label="Status" value={<StatusBadge status="active" />} />
      </DetailSection>
    </div>
  )
}
