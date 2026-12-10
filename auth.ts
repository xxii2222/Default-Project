"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { DEMO_ACCOUNTS, DEMO_COOKIE, demoDb } from "@/lib/demo";
import type { ActionState } from "@/lib/types";
import { safeRedirectPath } from "@/lib/utils";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function value(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function homeFor(role: "student" | "admin") {
  return role === "admin" ? "/admin" : "/dashboard";
}

export async function signInAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = value(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeRedirectPath(formData.get("next"), "");

  if (!EMAIL_RE.test(email)) {
    return {
      ok: false,
      errors: { email: "Enter a valid email address." },
      fieldValues: { email },
    };
  }
  if (!password) {
    return {
      ok: false,
      errors: { password: "Enter your password." },
      fieldValues: { email },
    };
  }

  if (!isSupabaseConfigured) {
    const profile = demoDb().profiles.find(
      (candidate) => candidate.email.toLowerCase() === email,
    );
    const expected = profile ? demoDb().passwords[profile.id] : undefined;
    if (!profile || password !== expected) {
      return {
        ok: false,
        message: "That email and password don’t match a preview account.",
        fieldValues: { email },
      };
    }
    const store = await cookies();
    store.set(DEMO_COOKIE, profile.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
    redirect(next || homeFor(profile.role));
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return {
      ok: false,
      message: "Email or password is incorrect. Please try again.",
      fieldValues: { email },
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = user
    ? await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle<{ role: "student" | "admin" }>()
    : { data: null };

  redirect(next || homeFor(profile?.role ?? "student"));
}

export async function signUpAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const fullName = value(formData, "full_name");
  const email = value(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm_password") ?? "");
  const fieldValues = { full_name: fullName, email };

  const errors: Record<string, string> = {};
  if (fullName.length < 2 || fullName.length > 80) {
    errors.full_name = "Enter your full name (2–80 characters).";
  }
  if (!EMAIL_RE.test(email)) {
    errors.email = "Enter a valid email address.";
  }
  if (password.length < 8) {
    errors.password = "Use at least 8 characters.";
  }
  if (password !== confirm) {
    errors.confirm_password = "Passwords do not match.";
  }
  if (formData.get("terms") !== "on") {
    errors.terms = "Please accept the acceptable use policy.";
  }
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, fieldValues };
  }

  if (!isSupabaseConfigured) {
    const store = demoDb();
    if (
      store.profiles.some(
        (profile) => profile.email.toLowerCase() === email,
      )
    ) {
      return {
        ok: false,
        message: "An account with that email already exists. Try signing in.",
        fieldValues: { email },
      };
    }
    const id = crypto.randomUUID();
    store.profiles.push({
      id,
      email,
      full_name: fullName,
      role: "student",
      created_at: new Date().toISOString(),
    });
    store.passwords[id] = password;
    const cookieStore = await cookies();
    cookieStore.set(DEMO_COOKIE, id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
    redirect("/dashboard");
  }

  const supabase = await createClient();
  const headerStore = await headers();
  const origin = `${headerStore.get("x-forwarded-proto") ?? "http"}://${
    headerStore.get("host") ?? "localhost:3000"
  }`;

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${origin}/auth/callback?next=/dashboard`,
    },
  });

  if (error) {
    return {
      ok: false,
      message: error.message,
      fieldValues: { full_name: fullName, email },
    };
  }

  if (data.session) redirect("/dashboard");

  return {
    ok: true,
    message:
      "Check your inbox to confirm your email address, then sign in to open the portal.",
    fieldValues: { email },
  };
}

export async function signOutAction() {
  if (!isSupabaseConfigured) {
    const store = await cookies();
    store.delete(DEMO_COOKIE);
    redirect("/sign-in");
  }

  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/sign-in");
}

export async function demoSignInAction(formData: FormData) {
  if (isSupabaseConfigured) redirect("/sign-in");

  const userId = String(formData.get("user_id") ?? "");
  const account = DEMO_ACCOUNTS.find((candidate) => candidate.id === userId);
  if (!account) redirect("/sign-in");

  const store = await cookies();
  store.set(DEMO_COOKIE, account.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  redirect(homeFor(account.role));
}
