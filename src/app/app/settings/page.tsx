"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Toast, useToast } from "@/components/bits";
import { seedState } from "@/lib/seed";
import { money, useDesk, useMetrics } from "@/lib/store";
import { cardError, formatCardNumber, formatExpiry } from "@/lib/tools";
import type { Workspace } from "@/lib/types";

const TIERS: { name: Workspace["plan"]; price: number; points: string[] }[] = [
  { name: "Starter", price: 0, points: ["1 product", "Up to 50 subscribers", "Email receipts"] },
  { name: "Growth", price: 19, points: ["Unlimited products", "Up to 1,000 subscribers", "Team roles & dunning"] },
  { name: "Scale", price: 49, points: ["Unlimited subscribers", "Multiple workspaces", "API access"] },
];

const CURRENCIES = [
  { code: "USD", label: "USD — US dollar ($)" },
  { code: "EUR", label: "EUR — Euro (€)" },
  { code: "GBP", label: "GBP — British pound (£)" },
  { code: "PKR", label: "PKR — Pakistani rupee (Rs)" },
];

export default function SettingsPage() {
  const { state, updateWorkspace, resetDemo } = useDesk();
  const m = useMetrics();
  const { toast, showToast, dismissToast } = useToast();
  const ws = state.workspace;

  const [name, setName] = useState(ws.name);
  const [tagline, setTagline] = useState(ws.tagline);
  const [payoutEmail, setPayoutEmail] = useState(ws.payoutEmail);
  const [currency, setCurrency] = useState(ws.currency);
  const [taxRate, setTaxRate] = useState(String(ws.taxRate));
  const [checkoutTier, setCheckoutTier] = useState<Workspace["plan"] | null>(null);
  const [card, setCard] = useState("4242 4242 4242 4242");
  const [expiry, setExpiry] = useState("12/28");
  const [cvc, setCvc] = useState("123");
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Keep the form in sync after a demo reset.
  useEffect(() => {
    setName(ws.name);
    setTagline(ws.tagline);
    setPayoutEmail(ws.payoutEmail);
    setCurrency(ws.currency);
    setTaxRate(String(ws.taxRate));
  }, [ws.name, ws.tagline, ws.payoutEmail, ws.currency, ws.taxRate]);

  const taxNum = Number(taxRate);
  const previewTax = Number.isFinite(taxNum) ? Math.round(27 * (taxNum / 100) * 100) / 100 : 0;

  function saveWorkspace(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Store name cannot be empty — buyers see it at checkout.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payoutEmail.trim()))
      return setError("Enter a valid payout email.");
    if (!Number.isFinite(taxNum) || taxNum < 0 || taxNum > 60)
      return setError("Tax rate must be between 0% and 60%.");
    setError(null);
    const prev = { ...ws };
    updateWorkspace({
      name: name.trim(),
      tagline: tagline.trim(),
      payoutEmail: payoutEmail.trim(),
      currency,
      taxRate: Math.round(taxNum * 100) / 100,
    });
    showToast(
      `Saved — sidebar, checkout and every amount now use ${currency} and ${taxNum}% tax.`,
      () => updateWorkspace(prev),
    );
  }

  function payDemo(e: FormEvent) {
    e.preventDefault();
    if (!checkoutTier) return;
    const problem = cardError(card, expiry, cvc);
    if (problem) return setError(problem);
    setError(null);
    setPaying(true);
    // Demo checkout only. Production creates a Stripe Checkout session from
    // a Node API route and confirms via webhook — no keys needed here.
    setTimeout(() => {
      const prevPlan = ws.plan;
      updateWorkspace({ plan: checkoutTier });
      setPaying(false);
      setCheckoutTier(null);
      showToast(`You're on ${checkoutTier}. No real charge (demo).`, () =>
        updateWorkspace({ plan: prevPlan }),
      );
    }, 750);
  }

  const toggles: {
    key: "emailReceipts" | "dunningEmails" | "trialReminders";
    title: string;
    sub: string;
  }[] = [
    {
      key: "emailReceipts",
      title: "Email receipts",
      sub: "A proper receipt after every charge — Marta's accountant approves.",
    },
    {
      key: "dunningEmails",
      title: "Failed-payment emails",
      sub: "The polite update-card nudge when a charge declines, before each retry.",
    },
    {
      key: "trialReminders",
      title: "Trial-ending reminders",
      sub: "One email, two days before the first charge. Nadia gets hers on the 17th.",
    },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Settings & billing</h1>
          <p className="sub">
            Store identity, currency, tax and your LaunchDesk plan. Everything
            here persists in your browser and reflects across the desk instantly.
          </p>
        </div>
      </div>

      <div className="two-col">
        <div>
          <section className="panel" aria-label="Store settings">
            <div className="panel-head">
              <h2>Your store</h2>
              <span className="badge badge-role">{ws.plan}</span>
            </div>
            <form onSubmit={saveWorkspace} noValidate>
              <div className="field">
                <label className="label" htmlFor="ws-name">Store name</label>
                <input id="ws-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
                <p className="hint">Shows in the sidebar, dashboard title and storefront preview.</p>
              </div>
              <div className="field">
                <label className="label" htmlFor="ws-tagline">Tagline</label>
                <input id="ws-tagline" className="input" value={tagline} onChange={(e) => setTagline(e.target.value)} />
              </div>
              <div className="form-grid">
                <div className="field">
                  <label className="label" htmlFor="ws-currency">Currency</label>
                  <select id="ws-currency" className="select" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                    {CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label className="label" htmlFor="ws-tax">Tax / VAT rate (%)</label>
                  <input id="ws-tax" className="input" type="number" min="0" max="60" step="0.5" inputMode="decimal" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} />
                </div>
              </div>
              <div className="field">
                <label className="label" htmlFor="ws-payout">Payout email</label>
                <input id="ws-payout" className="input" type="email" value={payoutEmail} onChange={(e) => setPayoutEmail(e.target.value)} />
                <p className="hint">Where payout notifications land. Teresa (accountant) gets copied in tax season.</p>
              </div>
              <div className="invoice-preview" aria-live="polite">
                <span className="live-preview-label">Receipt preview — updates as you type</span>
                <div className="receipt-mini">
                  <b>{name.trim() || "Your store"}</b>
                  <span>{tagline.trim() || "Your tagline"}</span>
                  <span>Lo-fi Loops Vol. 3 · Bedroom producer — {money(27, currency)}</span>
                  <span>Tax ({Number.isFinite(taxNum) ? taxNum : 0}%) — {money(previewTax, currency)}</span>
                  <span className="receipt-total">Total {money(27 + previewTax, currency)}</span>
                </div>
              </div>
              {error && !checkoutTier ? <p className="error-text" role="alert">{error}</p> : null}
              <button type="submit" className="btn btn-accent" style={{ marginTop: 14 }}>
                Save settings
              </button>
            </form>

            <div style={{ marginTop: 10 }}>
              {toggles.map((t) => (
                <div className="toggle-row" key={t.key}>
                  <div>
                    <div className="t-title">{t.title}</div>
                    <div className="t-sub">{t.sub}</div>
                  </div>
                  <label className="switch">
                    <input
                      type="checkbox"
                      aria-label={t.title}
                      checked={ws[t.key]}
                      onChange={(e) => {
                        const next = e.target.checked;
                        updateWorkspace({ [t.key]: next });
                        showToast(`${t.title} ${next ? "on" : "off"}.`, () =>
                          updateWorkspace({ [t.key]: !next }),
                        );
                      }}
                    />
                    <span className="track" />
                  </label>
                </div>
              ))}
            </div>
          </section>

          <section className="panel" aria-label="Demo data">
            <div className="panel-head">
              <h2>Demo data</h2>
            </div>
            <p style={{ color: "var(--ink-2)", marginBottom: 14 }}>
              Everything you change lives in this browser only. Reset restores
              Inês&apos;s store exactly as seeded — 25 subscribers, $341.92 MRR,
              Gareth&apos;s card declined and all.
            </p>
            <button
              className="btn btn-ghost"
              onClick={() => {
                resetDemo();
                showToast(`Demo reset to ${seedState.workspace.name}, December 2026.`);
              }}
            >
              Reset demo data
            </button>
          </section>
        </div>

        <div>
          <section className="panel" aria-label="Current plan">
            <div className="panel-head">
              <h2>Your LaunchDesk plan</h2>
              <span className="badge badge-role">{ws.plan}</span>
            </div>
            <dl className="kv">
              <div><dt>Current plan</dt><dd>{ws.plan}</dd></div>
              <div><dt>Subscribers</dt><dd>{m.totalCount} total · {m.activeCount} paying · {m.trialingCount} on trial</dd></div>
              <div><dt>Store MRR</dt><dd>{money(m.mrr, ws.currency)}/mo</dd></div>
              <div><dt>Refunded in December</dt><dd>{money(m.refundsThisMonth, ws.currency)}</dd></div>
              <div><dt>Next LaunchDesk bill</dt><dd>{ws.plan === "Starter" ? "— (free)" : "1 Jan 2027 (demo)"}</dd></div>
            </dl>
          </section>

          <section className="panel" aria-label="Change plan">
            <div className="panel-head">
              <div>
                <h2>Change plan</h2>
                <p className="sub">Demo checkout — card format and expiry are really validated.</p>
              </div>
            </div>
            <div className="billing-plans">
              {TIERS.map((tier, i) => {
                const current = ws.plan === tier.name;
                return (
                  <div className={`billing-plan${current ? " current" : ""}`} key={tier.name} style={{ animationDelay: `${i * 100}ms` }}>
                    <div className="plan-name">{tier.name}</div>
                    <div className="price">
                      {money(tier.price, ws.currency)}
                      <span> / month</span>
                    </div>
                    <ul>
                      {tier.points.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                    <button
                      className={`btn btn-sm ${current ? "btn-ghost" : "btn-accent"}`}
                      disabled={current}
                      onClick={() => {
                        setError(null);
                        if (tier.price === 0) {
                          const prevPlan = ws.plan;
                          updateWorkspace({ plan: tier.name });
                          showToast("You're on the free Starter plan.", () =>
                            updateWorkspace({ plan: prevPlan }),
                          );
                        } else {
                          setCheckoutTier(tier.name);
                        }
                      }}
                      style={{ width: "100%" }}
                    >
                      {current ? "Current plan" : tier.price === 0 ? "Switch to free" : `Upgrade to ${tier.name}`}
                    </button>
                  </div>
                );
              })}
            </div>
            <p className="hint" style={{ marginTop: 14 }}>
              Production note: checkout is structured for Stripe — a Node API
              route creates the Checkout session and a webhook confirms the
              subscription. The demo simulates that flow locally, so no Stripe
              keys are needed to try it.
            </p>
          </section>
        </div>
      </div>

      {checkoutTier ? (
        <div className="modal-backdrop" role="presentation" onClick={() => setCheckoutTier(null)}>
          <div className="modal" role="dialog" aria-modal="true" aria-label={`Demo checkout for ${checkoutTier}`} onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h2>Upgrade to {checkoutTier}</h2>
              <button className="icon-btn" onClick={() => setCheckoutTier(null)} aria-label="Close">✕</button>
            </div>
            <p style={{ color: "var(--ink-2)", marginBottom: 16 }}>
              Demo checkout — the pre-filled test card passes validation, an
              expired date won&apos;t. Nothing is charged.
            </p>
            <form onSubmit={payDemo} noValidate>
              <div className="field">
                <label className="label" htmlFor="card">Card number</label>
                <input id="card" className="input" inputMode="numeric" autoComplete="cc-number" value={card} onChange={(e) => setCard(formatCardNumber(e.target.value))} />
              </div>
              <div className="form-grid">
                <div className="field">
                  <label className="label" htmlFor="expiry">Expiry</label>
                  <input id="expiry" className="input" inputMode="numeric" placeholder="MM/YY" value={expiry} onChange={(e) => setExpiry(formatExpiry(e.target.value))} />
                </div>
                <div className="field">
                  <label className="label" htmlFor="cvc">CVC</label>
                  <input id="cvc" className="input" inputMode="numeric" value={cvc} onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))} />
                </div>
              </div>
              {error ? <p className="error-text" role="alert">{error}</p> : null}
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setCheckoutTier(null)}>Cancel</button>
                <button type="submit" className="btn btn-accent" disabled={paying}>
                  {paying
                    ? "Processing…"
                    : `Pay ${money(TIERS.find((t) => t.name === checkoutTier)?.price ?? 0, ws.currency)}/mo (demo)`}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
