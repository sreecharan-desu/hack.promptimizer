import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getCurrentUser } from "@/server/account";
import { authConfigured } from "@/server/db";
import { mailConfigured } from "@/server/mail";
import { safeNext } from "@/lib/safe-next";

export const metadata = { title: "Create account" };

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  if (authConfigured()) {
    const user = await getCurrentUser();
    if (user) redirect(safeNext(next));
  }
  return (
    <AuthForm
      mode="signup"
      next={next}
      configured={authConfigured()}
      mailReady={mailConfigured()}
      errorCode={error}
    />
  );
}
