"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { register } from "@/services/auth.service";
import GuestRoute from "@/components/GuestRoute";

function RegisterContent() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");

    try {
      await register({ name, email, password });
      router.replace("/login");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
  "w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted transition-colors focus:border-primary focus:outline-none";

  return (
    <main className="flex min-h-[calc(100dvh-72px)] items-center justify-center bg-background px-6 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 md:p-8">
        <div className="mb-8 text-center">
            <Link href="/" className="text-2xl font-bold tracking-tight">
                HireFlow<span className="text-primary">.</span>
            </Link>

            <h1 className="mt-6 text-3xl font-bold tracking-tight">
                Create your account
            </h1>

            <p className="mt-2 text-sm text-muted">
                Take the first step towards your next opportunity.
            </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
            <div>
                <label htmlFor="name" className="mb-2 block text-sm font-medium">
                    Full Name
                </label>
                <input
                    id="name"
                    type="text"
                    placeholder="Full name"
                    aria-label="Full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={inputClass}
                    autoComplete="name"
                    required
                />
            </div>

            <div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium">
                    Email
                </label>
                <input
                    id="email"
                    type="email"
                    placeholder="Email address"
                    aria-label="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    autoComplete="email"
                    required
                />
            </div>

            <div>
                <label htmlFor="password" className="mb-2 block text-sm font-medium">
                    Password
                </label>
                <input
                    id="password"
                    type="password"
                    placeholder="Password"
                    aria-label="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={inputClass}
                    autoComplete="new-password"
                    minLength={8}
                    required
                />
            </div>

          {error && (
            <p
                role="alert"
                className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400"
            >
                {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground transition-colors enabled:hover:bg-primary-hover disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 border-t border-border pt-6 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <GuestRoute>
      <RegisterContent />
    </GuestRoute>
  );
}