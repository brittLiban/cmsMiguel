import { AuthForm } from "../../components/auth-form";
import { SiteShell } from "../../components/site-shell";

export default function RegisterPage() {
  return (
    <SiteShell eyebrow="Authentication" title="Create Account">
      <AuthForm mode="register" />
    </SiteShell>
  );
}

