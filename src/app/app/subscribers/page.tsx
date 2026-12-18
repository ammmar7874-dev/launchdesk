"use client";

import { useEffect, useMemo, useState } from "react";
import { Avatar, Sparkline, StatusBadge, Toast, useToast } from "@/components/bits";
import { SubscriberDrawer } from "@/components/subscriber-drawer";
import { fmtDate, useDesk, useMoney } from "@/lib/store";
import { downloadCsv } from "@/lib/tools";
import type { Subscriber, SubscriberStatus } from "@/lib/types";

const FILTERS: { value: SubscriberStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Paying" },
  { value: "trialing", label: "On trial" },
  { value: "past_due", label: "Past due" },
  { value: "paused", label: "Paused" },
  { value: "canceled", label: "Canceled" },
];

type SortKey = "renewal" | "mrr-desc" | "mrr-asc" | "name" | "joined";

export default function SubscribersPage() {
  const { state, setSubscriberStatus } = useDesk();
  const fmt = useMoney();
  const { toast, showToast, dismissToast } = useToast();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<SubscriberStatus | "all">("all");
  const [productFilter, setProductFilter] = useState("all");
  const [sort, setSort] = useState<SortKey>("renewal");
  const [openSub, setOpenSub] = useState<Subscriber | null>(null);
  const [retrying, setRetrying] = useState<Record<string, number>>({});

  // ⌘K palette deep-link: /app/subscribers?open=sub-02
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("open");
    if (id) {
      const found = state.subscribers.find((s) => s.id === id);
      if (found) setOpenSub(found);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const productName = (id: string) => state.products.find((p) => p.id === id)?.name ?? id;
  const planName = (id: string) => state.plans.find((p) => p.id === id)?.name ?? id;

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of state.subscribers) map.set(s.status, (map.get(s.status) ?? 0) + 1);
    return map;
  }, [state.subscribers]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = state.subscribers.filter((s) => {
      if (filter !== "all" && s.status !== filter) return false;
      if (productFilter !== "all" && s.productId !== productFilter) return false;
      if (!q) return true;
      return [s.name, s.email, s.country, s.city ?? "", s.note ?? "", productName(s.productId)]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
    const sorted = [...rows];
    switch (sort) {
      case "mrr-desc":
        sorted.sort((a, b) => b.mrr - a.mrr);
        break;
      case "mrr-asc":
        sorted.sort((a, b) => a.mrr - b.mrr);
        break;
      case "name":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "joined":
        sorted.sort((a, b) => b.joined.localeCompare(a.joined));
        break;
      default:
        sorted.sort((a, b) => a.renewal.localeCompare(b.renewal));
    }
    return sorted;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.subscribers, query, filter, productFilter, sort]);

  const visibleMrr = visible
    .filter((s) => s.status === "active")
    .reduce((sum, s) => sum + s.mrr, 0);

  function changeStatus(s: Subscriber, next: SubscriberStatus, verb: string) {
    const prev = s.status;
    setSubscriberStatus(s.id, next);
    showToast(`${s.name} ${verb}.`, () => setSubscriberStatus(s.id, prev));
  }

  function retry(s: Subscriber) {
    if (retrying[s.id]) return;
    setRetrying((r) => ({ ...r, [s.id]: 10 }));
    const tick = setInterval(() => {
      setRetrying((r) => {
        const next = (r[s.id] ?? 0) + Math.round(10 + Math.random() * 16);
        if (next >= 100) {
          clearInterval(tick);
          setTimeout(() => {
            setRetrying((rr) => ({ ...rr, [s.id]: 0 }));
            setSubscriberStatus(s.id, "active", "Retry worked — card went through");
            showToast(`Retry worked — ${fmt(s.mrr)} collected from ${s.name}.`);
          }, 250);
          return { ...r, [s.id]: 100 };
        }
        return { ...r, [s.id]: next };
      });
    }, 170);
  }

  function exportVisible() {
    downloadCsv("launchdesk-subscribers-filtered.csv", [
      ["Name", "Email", "City", "Country", "Product", "Plan", "Status", "MRR", "Joined", "Renewal", "Last paid", "Note"],
      ...visible.map((s) => [
        s.name, s.email, s.city ?? "", s.country, productName(s.productId), planName(s.planId),
        s.status, s.mrr.toFixed(2), s.joined, s.renewal, s.lastPaid ?? "", s.note ?? "",
      ]),
    ]);
    showToast(`${visible.length} subscribers exported (current filter).`);
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Subscribers</h1>
          <p className="sub">
            {state.subscribers.length} people, 11 countries, one very patient
            retry schedule. Tap anyone for payment history, refunds and email.
          </p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={exportVisible}>
          ⤓ Export these {visible.length}
        </button>
      </div>

      <div className="toolbar">
        <input
          className="input"
          type="search"
          placeholder="Search name, city, product, note… (try 'Kyoto')"
          aria-label="Search subscribers"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          className="select"
          aria-label="Filter by product"
          value={productFilter}
          onChange={(e) => setProductFilter(e.target.value)}
        >
          <option value="all">All products</option>
          {state.products.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        <select
          className="select"
          aria-label="Sort subscribers"
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
        >
          <option value="renewal">Sort: next renewal</option>
          <option value="mrr-desc">Sort: pays most</option>
          <option value="mrr-asc">Sort: pays least</option>
          <option value="joined">Sort: newest first</option>
          <option value="name">Sort: name A–Z</option>
        </select>
      </div>

      <div className="chip-row" role="tablist" aria-label="Filter by status">
        {FILTERS.map((f, i) => (
          <button
            key={f.value}
            role="tab"
            aria-selected={filter === f.value}
            className={`chip${filter === f.value ? " active" : ""}`}
            style={{ animationDelay: `${i * 55}ms` }}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
            {f.value !== "all" ? ` (${counts.get(f.value) ?? 0})` : ` (${state.subscribers.length})`}
          </button>
        ))}
        <span className="chip-row-meta">
          showing {visible.length} · {fmt(Math.round(visibleMrr * 100) / 100)}/mo paying
        </span>
      </div>

      {visible.length === 0 ? (
        <div className="empty">
          <strong>Nobody matches that</strong>
          <p>
            No subscriber fits “{query}”
            {filter !== "all" ? ` with status ${filter.replace("_", " ")}` : ""}. They might
            be under a different product — or genuinely not here yet.
          </p>
          <div style={{ marginTop: 14 }}>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setQuery("");
                setFilter("all");
                setProductFilter("all");
              }}
            >
              Clear search & filters
            </button>
          </div>
        </div>
      ) : (
        <div className="rows">
          {visible.map((s, i) => (
            <div
              className="row-card wide sub-row"
              key={s.id}
              style={{ animationDelay: `${Math.min(i, 10) * 55}ms` }}
            >
              <button type="button" className="row-main row-open" onClick={() => setOpenSub(s)}>
                <Avatar name={s.name} photo={s.photo} size={44} />
                <span>
                  <span className="row-title">
                    {s.name} <span className="who-city">· {s.city ?? s.country}</span>
                  </span>
                  <span className="row-sub">{s.note}</span>
                  <span className="row-sub">
                    since {fmtDate(s.joined)} · last paid {s.lastPaid ?? "—"}
                  </span>
                </span>
              </button>
              <div className="row-meta">
                <span><b>{productName(s.productId)}</b></span>
                <span>{planName(s.planId)}</span>
                <Sparkline values={s.spark} width={56} height={18} />
              </div>
              <div className="row-meta">
                <span><b>{s.status === "canceled" ? "—" : `${fmt(s.mrr)}/mo`}</b></span>
                <span>
                  {s.status === "canceled"
                    ? `Ended ${fmtDate(s.renewal)}`
                    : s.status === "trialing"
                      ? `Trial ends ${fmtDate(s.renewal)}`
                      : s.status === "paused"
                        ? `Paused until ${fmtDate(s.renewal)}`
                        : `Renews ${fmtDate(s.renewal)}`}
                </span>
                <StatusBadge status={s.status} />
              </div>
              <div className="row-actions">
                {s.status === "past_due" ? (
                  <button
                    type="button"
                    className="btn btn-accent btn-sm"
                    disabled={!!retrying[s.id]}
                    onClick={() => retry(s)}
                  >
                    {retrying[s.id] ? `Retrying… ${retrying[s.id]}%` : "Retry payment"}
                  </button>
                ) : null}
                {s.status === "trialing" ? (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => changeStatus(s, "active", "converted to paid")}>
                    Convert
                  </button>
                ) : null}
                {s.status === "active" ? (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => changeStatus(s, "paused", "paused")}>
                    Pause
                  </button>
                ) : null}
                {s.status === "paused" ? (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => changeStatus(s, "active", "resumed")}>
                    Resume
                  </button>
                ) : null}
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpenSub(s)}>
                  Details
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
      )}

      {openSub ? (
        <SubscriberDrawer sub={openSub} onClose={() => setOpenSub(null)} showToast={showToast} />
      ) : null}
      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
