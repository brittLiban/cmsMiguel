import { ForgotPasswordForm } from "../../components/forgot-password-form";
import { SiteShell } from "../../components/site-shell";

export default function ForgotPasswordPage() {
  return (
    <SiteShell eyebrow="Authentication" title="Forgot Password">
      <ForgotPasswordForm />
    </SiteShell>
  );
}

