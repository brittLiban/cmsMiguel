import { ResetPasswordForm } from "../../components/reset-password-form";
import { SiteShell } from "../../components/site-shell";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <SiteShell eyebrow="Authentication" title="Reset Password">
      {token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <div className="rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-6 text-black/70">
          Missing reset token.
        </div>
      )}
    </SiteShell>
  );
}
