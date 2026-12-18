"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Brand } from "@/components/bits";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/seed";
import { AUTH_KEY } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setError(null);
    setBusy(true);
    // Demo auth: any well-formed credentials open the seeded workspace.
    // Production swaps this for email/password + JWT cookies against PostgreSQL
    // (see db/schema.sql: users + sessions tables).
    try {
      window.localStorage.setItem(AUTH_KEY, email);
    } catch {
      // ignore
    }
    setTimeout(() => router.push("/app"), 350);
  }

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <div className="auth-photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=1000&auto=format&fit=crop"
            alt="Retro tech and game gear on a creator's desk"
          />
          <p className="auth-photo-cap">
            Your store, <em>on repeat.</em>
          </p>
        </div>
        <div className="auth-card">
          <Link href="/" aria-label="Back to LaunchDesk home">
            <Brand sub="Subscription desk" />
          </Link>
          <h1>Welcome back</h1>
          <p className="sub">
            Sign in to your store desk — products, subscribers and revenue are
            where you left them.
          </p>

          <div className="demo-box">
            <strong>Free demo account</strong>
            <br />
            Email <code>{DEMO_EMAIL}</code> · Password <code>{DEMO_PASSWORD}</code>
            <br />
            Already filled in below — just press sign in.
          </div>

          <form onSubmit={onSubmit} noValidate>
            <div className="field">
              <label className="label" htmlFor="email">Email</label>
              <input
                id="email"
                className="input"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label className="label" htmlFor="password">Password</label>
              <input
                id="password"
                className="input"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error ? (
              <p className="error-text" role="alert">{error}</p>
            ) : null}
            <button className="btn btn-accent" type="submit" disabled={busy} style={{ marginTop: 8 }}>
              {busy ? "Opening your desk…" : <>Sign in <span className="arr">→</span></>}
            </button>
          </form>

          <p className="auth-alt">
            New to LaunchDesk? <Link href="/#pricing">Start free</Link> ·{" "}
            <Link href="/app">Skip to the demo</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
