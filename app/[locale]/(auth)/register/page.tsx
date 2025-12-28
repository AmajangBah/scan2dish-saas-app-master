"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { z } from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { createBrowserSupabase } from "@/lib/supabase/client";
import Route from "@/app/constants/Route";

/* -------------------------------------------------------------------------- */
/*                                   Schema                                   */
/* -------------------------------------------------------------------------- */

const SignupSchema = z
  .object({
    businessName: z.string().min(1, "Business name is required"),
    email: z.string().email("Invalid email address"),
    phone: z.string().min(8, "Phone number is too short"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

type SignupValues = z.infer<typeof SignupSchema>;

/* -------------------------------------------------------------------------- */
/*                                Component                                   */
/* -------------------------------------------------------------------------- */

export default function SignupPage() {
  const router = useRouter();
  const supabase = createBrowserSupabase();

  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<SignupValues>({
    resolver: zodResolver(SignupSchema),
    defaultValues: {
      businessName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = (values: SignupValues) => {
    setError(null);

    startTransition(async () => {
      try {
        /* ----------------------------- Sign up user ----------------------------- */
        const { data, error: authError } = await supabase.auth.signUp({
          email: values.email,
          password: values.password,
          options: {
            data: {
              business_name: values.businessName,
              phone: values.phone,
            },
          },
        });

        if (authError) throw authError;
        if (!data.user) throw new Error("User creation failed");

        /* --------------------------- Create restaurant -------------------------- */
        const { error: dbError } = await supabase.from("restaurants").insert({
          user_id: data.user.id,
          name: values.businessName,
          phone: values.phone,
          brand_color: "#C84501",
          currency: "GMD",
        });

        if (dbError) throw dbError;

        /* ---------------------- Email confirmation handling --------------------- */
        if (!data.session) {
          router.push(
            `/verify-email?email=${encodeURIComponent(values.email)}`
          );
          return;
        }

        router.push(Route.DASHBOARD);
        form.reset();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Signup failed. Try again."
        );
      }
    });
  };

  return (
    <div className="max-w-md mx-auto py-10">
      {/* Header */}
      <div className="text-center space-y-2 mb-10">
        <Link href={Route.HOME}>
          <h1 className="text-4xl font-bold">
            <span>Scan</span>
            <span className="text-[#C84501]">2Dish</span>
          </h1>
        </Link>
        <p className="text-gray-600 text-xl mt-4">
          Create your account to get started
        </p>
      </div>

      <h2 className="text-xl font-semibold mb-4">Sign Up</h2>

      {error && (
        <div className="rounded-lg bg-red-100 px-4 py-3 text-red-700 mb-4">
          {error}
        </div>
      )}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="businessName"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input placeholder="Business Name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input placeholder="Email" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input placeholder="Phone Number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input type="password" placeholder="Password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    type="password"
                    placeholder="Confirm Password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            disabled={isPending}
            className="w-full bg-orange-700 hover:bg-orange-800"
          >
            {isPending ? "Creating account..." : "Sign Up"}
          </Button>
        </form>
      </Form>

      <p className="text-center text-gray-600 mt-4">
        Already have an account?{" "}
        <Link href={Route.LOGINPAGE} className="text-[#C84501] font-medium">
          Log in
        </Link>
      </p>
    </div>
  );
}
