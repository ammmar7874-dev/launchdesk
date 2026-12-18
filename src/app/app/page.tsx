"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Avatar, Counter, RevenueChart, Sparkline, StatusBadge, Toast, useToast } from "@/components/bits";
import { SubscriberDrawer } from "@/components/subscriber-drawer";
import { revenueSeries } from "@/lib/seed";
import { fmtDate, monthLabel, useDesk, useMetrics, useMoney } from "@/lib/store";
import { downloadCsv } from "@/lib/tools";
import type { Subscriber } from "@/lib/types";

const ACTIVITY_ICON: Record<string, string> = {
  signup: "✦",
  payment: "$",
  churn: "!",
  plan: "▦",
  team: "⚑",
  email: "✉",
  refund: "↩",
  discount: "%",
};

export default function DashboardPage() {
  const { state, setSubscriberStatus } = useDesk();
  const m = useMetrics();
  const fmt = useMoney();
  const { toast, showToast, dismissToast } = useToast();
  const [range, setRange] = useState(12);
  const [openSub, setOpenSub] = useState<Subscriber | null>(null);
  const [retrying, setRetrying] = useState<Record<string, number>>({});

  const productName = (id: string) => state.products.find((p) => p.id === id)?.name ?? id;
  const upcoming = [...state.subscribers]
    .filter((s) => s.status === "active" || s.status === "trialing")
    .sort((a, b) => a.renewal.localeCompare(b.renewal))
    .slice(0, 5);
  const pastDue = state.subscribers.filter((s) => s.status === "past_due");
  const livePlans = state.plans.filter((p) => p.status === "live").length;
  const symbol = fmt(0).replace(/[\d.,\s]/g, "") || "$";
  const decGrowth = ((341.92 - 316.4) / 316.4) * 100;

  const cohorts = useMemo(() => {
    const map = new Map<string, { joined: number; still: number }>();
    for (const s of state.subscribers) {
      const key = s.joined.slice(0, 7);
      const row = map.get(key) ?? { joined: 0, still: 0 };
      row.joined += 1;
      if (s.status !== "canceled") row.still += 1;
      map.set(key, row);
    }
    return [...map.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-7)
      .map(([key, v]) => ({
        label: monthLabel(`${key}-01`),
        ...v,
        pct: v.joined ? Math.round((v.still / v.joined) * 100) : 0,
      }));
  }, [state.subscribers]);

  function retry(sub: Subscriber) {
    if (retrying[sub.id]) return;
    setRetrying((r) => ({ ...r, [sub.id]: 10 }));
    const tick = setInterval(() => {
      setRetrying((r) => {
        const next = (r[sub.id] ?? 0) + Math.round(10 + Math.random() * 16);
        if (next >= 100) {
          clearInterval(tick);
          setTimeout(() => {
            setRetrying((rr) => ({ ...rr, [sub.id]: 0 }));
            setSubscriberStatus(sub.id, "active", "Retry worked — card went through");
            showToast(`Retry worked — ${fmt(sub.mrr)} collected from ${sub.name}. MRR updated.`);
          }, 250);
          return { ...r, [sub.id]: 100 };
        }
        return { ...r, [sub.id]: next };
      });
    }, 170);
  }

  function exportRevenue() {
    downloadCsv("launchdesk-revenue-2026.csv", [
      ["Month", "MRR", "Currency"],
      ...revenueSeries.map((r) => [`${r.month} 2026`, r.mrr.toFixed(2), state.workspace.currency]),
      ["December active subscribers", m.activeCount, ""],
      ["Refunds this month", m.refundsThisMonth.toFixed(2), state.workspace.currency],
    ]);
    showToast("Revenue CSV downloaded — Jan to Dec, plus refunds.");
  }

  function exportSubscribers() {
    downloadCsv("launchdesk-subscribers.csv", [
      ["Name", "Email", "City", "Country", "Product", "Plan", "Status", "MRR", "Joined", "Renewal", "Note"],
      ...state.subscribers.map((s) => [
        s.name,
        s.email,
        s.city ?? "",
        s.country,
        productName(s.productId),
        state.plans.find((p) => p.id === s.planId)?.name ?? "",
        s.status,
        s.mrr.toFixed(2),
        s.joined,
        s.renewal,
        s.note ?? "",
      ]),
    ]);
    showToast(`${state.subscribers.length} subscribers exported to CSV.`);
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{state.workspace.name}</h1>
          <p className="sub">
            December 2026 · {livePlans} live plans across{" "}
            {state.products.filter((p) => p.status === "live").length} products ·{" "}
            {state.workspace.tagline}
          </p>
        </div>
        <div className="head-actions">
          <button type="button" className="btn btn-ghost" onClick={exportSubscribers}>
            ⤓ Subscribers CSV
          </button>
          <Link className="btn btn-accent" href="/app/products?checkout=1">
            + Run a checkout
          </Link>
        </div>
      </div>

      <section className="stat-grid" aria-label="Key metrics">
        <div className="stat" style={{ animationDelay: "0ms" }}>
          <p className="label">Monthly recurring revenue</p>
          <p className="value lime">
            <Counter value={m.mrr} prefix={symbol} decimals={2} />
          </p>
          <p className="delta delta-up">▲ {decGrowth.toFixed(1)}% vs November&apos;s {fmt(316.4)}</p>
        </div>
        <div className="stat" style={{ animationDelay: "90ms" }}>
          <p className="label">Paying subscribers</p>
          <p className="value"><Counter value={m.activeCount} /></p>
          <p className="delta delta-up">
            +{m.trialingCount} on trial ({fmt(m.trialMrr)}/mo if they convert)
            {m.pausedCount ? ` · ${m.pausedCount} paused` : ""}
          </p>
        </div>
        <div className="stat" style={{ animationDelay: "180ms" }}>
          <p className="label">Churn, all year</p>
          <p className="value"><Counter value={m.churnRate} suffix="%" decimals={1} /></p>
          <p className="delta delta-warn">
            {m.canceledCount} canceled of {m.totalCount} — both left kindly
          </p>
        </div>
        <div className="stat" style={{ animationDelay: "270ms" }}>
          <p className="label">Refunded in December</p>
          <p className="value"><Counter value={m.refundsThisMonth} prefix={symbol} decimals={2} /></p>
          <p className="delta">ARR run-rate {fmt(m.arr)} · avg {fmt(m.arpu)}/subscriber</p>
        </div>
      </section>

      {pastDue.length > 0 ? (
        <section className="panel pastdue-panel" aria-label="Failed payments">
          <div className="panel-head">
            <div>
              <h2>{pastDue.length} failed payment{pastDue.length > 1 ? "s" : ""} to recover</h2>
              <p className="sub">Retry now and watch them flip back to active — MRR updates live.</p>
            </div>
          </div>
          <div className="rows">
            {pastDue.map((s, i) => (
              <div className="row-card wide" key={s.id} style={{ animationDelay: `${i * 80}ms` }}>
                <button type="button" className="row-main row-open" onClick={() => setOpenSub(s)}>
                  <Avatar name={s.name} photo={s.photo} />
                  <span>
                    <span className="row-title">{s.name}</span>
                    <span className="row-sub">{s.note}</span>
                  </span>
                </button>
                <div className="row-meta">
                  <b>{fmt(s.mrr)}/mo</b>
                  <span>card ···· {s.cardLast4}</span>
                </div>
                <StatusBadge status={s.status} />
                <div className="row-actions">
                  <button
                    type="button"
                    className="btn btn-accent btn-sm"
                    disabled={!!retrying[s.id]}
                    onClick={() => retry(s)}
                  >
                    {retrying[s.id] ? `Retrying… ${retrying[s.id]}%` : "Retry payment"}
                  </button>
                </div>
                {retrying[s.id] ? (
                  <div className="retry-bar wide-bar" role="progressbar" aria-valuenow={retrying[s.id]} aria-valuemin={0} aria-valuemax={100}>
                    <span style={{ width: `${retrying[s.id]}%` }} />
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : (
        <div className="demo-banner" role="status">
          <span>
            <strong>No failed payments.</strong> Every card went through — enjoy the quiet desk.
          </span>
        </div>
      )}

      <div className="two-col">
        <section className="panel" aria-label="Revenue chart">
          <div className="panel-head">
            <div>
              <h2>Recurring revenue, 2026</h2>
              <p className="sub">From {fmt(87.5)} in January to {fmt(m.mrr)} now</p>
            </div>
            <div className="range-toggle" role="group" aria-label="Chart range">
              {[3, 6, 12].map((r) => (
                <button
                  key={r}
                  type="button"
                  className={range === r ? "active" : ""}
                  aria-pressed={range === r}
                  onClick={() => setRange(r)}
                >
                  {r}M
                </button>
              ))}
            </div>
          </div>
          <RevenueChart range={range} currencySymbol={symbol} />
          <div className="chart-legend">
            <span>Jan <b>{fmt(87.5)}/mo</b></span>
            <span>Jun <b>{fmt(171.67)}/mo</b></span>
            <span>Dec <b>{fmt(341.92)}/mo</b></span>
            <button type="button" className="legend-export" onClick={exportRevenue}>
              ⤓ Export revenue CSV
            </button>
          </div>
        </section>

        <section className="panel" aria-label="Recent activity">
          <div className="panel-head">
            <h2>Recent activity</h2>
            <span className="sub">real events, newest first</span>
          </div>
          <ul className="activity-list">
            {state.activity.slice(0, 7).map((a, i) => (
              <li key={a.id} style={{ animationDelay: `${i * 70}ms` }}>
                <span className={`activity-dot dot-${a.kind}`} aria-hidden="true">
                  {ACTIVITY_ICON[a.kind] ?? "•"}
                </span>
                <div>
                  <div className="txt">{a.text}</div>
                  <div className="det">{a.detail}</div>
                </div>
                <span className="when">{a.when}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="two-col" style={{ marginTop: 16 }}>
        <section className="panel" aria-label="Retention by signup month">
          <div className="panel-head">
            <div>
              <h2>Who stuck around?</h2>
              <p className="sub">Retention by signup month — still subscribed today</p>
            </div>
          </div>
          <table className="cohort">
            <thead>
              <tr>
                <th scope="col">Joined</th>
                <th scope="col">People</th>
                <th scope="col">Still here</th>
                <th scope="col"><span className="sr-only">Retention bar</span></th>
              </tr>
            </thead>
            <tbody>
              {cohorts.map((c, i) => (
                <tr key={c.label} style={{ animationDelay: `${i * 60}ms` }}>
                  <td>{c.label}</td>
                  <td>{c.joined}</td>
                  <td>
                    <b>{c.still}</b> · {c.pct}%
                  </td>
                  <td>
                    <span className="cohort-bar" aria-hidden="true">
                      <span style={{ width: `${c.pct}%`, animationDelay: `${i * 90}ms` }} />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="hint">
            February&apos;s cohort is Beatriz and Yusuf — both still here, both
            on yearly plans I refuse to raise.
          </p>
        </section>

        <section className="panel" aria-label="Upcoming renewals">
          <div className="panel-head">
            <div>
              <h2>Next charges & trial ends</h2>
              <p className="sub">Tap a person for their full story</p>
            </div>
            <Link href="/app/subscribers">
              All {m.totalCount} <span className="arr">→</span>
            </Link>
          </div>
          <div className="rows">
            {upcoming.map((s, i) => (
              <button
                type="button"
                className="row-card wide row-button"
                key={s.id}
                style={{ animationDelay: `${i * 70}ms` }}
                onClick={() => setOpenSub(s)}
              >
                <span className="row-main">
                  <Avatar name={s.name} photo={s.photo} />
                  <span>
                    <span className="row-title">
                      {s.name} <span className="who-city">· {s.city}</span>
                    </span>
                    <span className="row-sub">{s.note}</span>
                  </span>
                </span>
                <span className="row-meta">
                  <span>
                    {s.status === "trialing" ? "Trial ends" : "Renews"} <b>{fmtDate(s.renewal)}</b>
                  </span>
                  <Sparkline values={s.spark} width={52} height={18} />
                </span>
                <span className="row-meta">
                  <b>{fmt(s.mrr)}/mo</b>
                  <StatusBadge status={s.status} />
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {openSub ? (
        <SubscriberDrawer sub={openSub} onClose={() => setOpenSub(null)} showToast={showToast} />
      ) : null}
      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
