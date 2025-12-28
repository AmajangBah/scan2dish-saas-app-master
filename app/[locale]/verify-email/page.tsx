"use client";

import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { MailCheck } from "lucide-react";
import Link from "next/link";
import Route from "@/app/constants/Route";
import { createBrowserSupabase } from "@/lib/supabase/client";

export default function VerifyEmailPage() {
  const params = useSearchParams();
  const email = params.get("email");
  const supabase = createBrowserSupabase();

  const resendEmail = async () => {
    if (!email) return;

    await supabase.auth.resend({
      type: "signup",
      email,
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-md text-center space-y-6">
        <MailCheck className="mx-auto h-14 w-14 text-orange-600" />

        <h1 className="text-2xl font-bold">Verify your email</h1>

        <p className="text-gray-600">We sent a confirmation link to:</p>

        <p className="font-medium break-all">{email}</p>

        <p className="text-sm text-gray-500">
          Click the link in your email to activate your account.
        </p>

        <div className="space-y-3">
          <Button className="w-full" asChild>
            <Link href={Route.LOGINPAGE}>Go to login</Link>
          </Button>

          <Button variant="outline" className="w-full" onClick={resendEmail}>
            Resend confirmation email
          </Button>
        </div>

        <p className="text-xs text-gray-400">
          Check your spam folder if you don’t see the email.
        </p>
      </div>
    </div>
  );
}
