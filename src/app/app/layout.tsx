"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Avatar, Brand } from "@/components/bits";
import { AUTH_KEY, DeskProvider, useDesk, useMoney } from "@/lib/store";

const NAV = [
  { href: "/app", label: "Dashboard", icon: "◈" },
  { href: "/app/products", label: "Products & plans", icon: "▦" },
  { href: "/app/subscribers", label: "Subscribers", icon: "◎" },
  { href: "/app/team", label: "Team", icon: "⚑" },
  { href: "/app/settings", label: "Settings & billing", icon: "⚙" },
];

interface PaletteItem {
  id: string;
  group: string;
  label: string;
  hint: string;
  photo?: string;
  go: () => void;
}

function CommandPalette({ onClose }: { onClose: () => void }) {
  const { state } = useDesk();
  const fmt = useMoney();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase();
    const match = (...fields: string[]) =>
      !q || fields.some((f) => f.toLowerCase().includes(q));
    const list: PaletteItem[] = [];
    for (const s of state.subscribers) {
      if (match(s.name, s.email, s.city ?? "", s.country, s.status)) {
        list.push({
          id: `sub-${s.id}`,
          group: "Subscribers",
          label: s.name,
          hint: `${s.city ?? s.country} · ${s.status.replace("_", " ")} · ${fmt(s.mrr)}/mo`,
          photo: s.photo,
          go: () => router.push(`/app/subscribers?open=${s.id}`),
        });
      }
    }
    for (const p of state.products) {
      if (match(p.name, p.kind)) {
        list.push({
          id: `prod-${p.id}`,
          group: "Products",
          label: p.name,
          hint: `${p.kind} · ${p.status}`,
          go: () => router.push(`/app/products?highlight=${p.id}`),
        });
      }
    }
    for (const pl of state.plans) {
      if (match(pl.name)) {
        const prod = state.products.find((p) => p.id === pl.productId);
        list.push({
          id: `plan-${pl.id}`,
          group: "Plans",
          label: pl.name,
          hint: `${prod?.name ?? ""} · ${fmt(pl.price)}/${pl.interval}`,
          go: () => router.push(`/app/products?highlight=${pl.productId}`),
        });
      }
    }
    const actions: PaletteItem[] = [
      { id: "a-dash", group: "Go to", label: "Dashboard", hint: "MRR, chart, renewals", go: () => router.push("/app") },
      { id: "a-checkout", group: "Go to", label: "Run a demo checkout", hint: "Add a subscriber with a test card", go: () => router.push("/app/products?checkout=1") },
      { id: "a-discounts", group: "Go to", label: "Discount codes", hint: "PORTO20, STUDENT35…", go: () => router.push("/app/products?discounts=1") },
      { id: "a-settings", group: "Go to", label: "Settings & billing", hint: "Store name, currency, tax", go: () => router.push("/app/settings") },
      { id: "a-team", group: "Go to", label: "Team", hint: "Roles and invites", go: () => router.push("/app/team") },
    ];
    for (const a of actions) if (match(a.label, a.hint)) list.push(a);
    return list.slice(0, 14);
  }, [query, state, router, fmt]);

  useEffect(() => setCursor(0), [query]);

  function onKey(e: React.KeyboardEvent) {
    if (e.key === "Escape") onClose();
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => Math.min(c + 1, items.length - 1));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) => Math.max(c - 1, 0));
    }
    if (e.key === "Enter" && items[cursor]) {
      items[cursor].go();
      onClose();
    }
  }

  let lastGroup = "";
  return (
    <div className="modal-backdrop palette-backdrop" role="presentation" onClick={onClose}>
      <div
        className="palette"
        role="dialog"
        aria-modal="true"
        aria-label="Search products, subscribers and actions"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="palette-input-row">
          <span aria-hidden="true">⌕</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKey}
            placeholder="Search subscribers, products, plans…"
            aria-label="Search subscribers, products, plans"
          />
          <kbd>esc</kbd>
        </div>
        <div className="palette-list" role="listbox" aria-label="Search results">
          {items.length === 0 ? (
            <p className="palette-empty">
              Nobody and nothing matches “{query}”. Try a city — Lisbon, Kyoto, Cardiff…
            </p>
          ) : (
            items.map((item, i) => {
              const header = item.group !== lastGroup ? item.group : null;
              lastGroup = item.group;
              return (
                <div key={item.id}>
                  {header ? <div className="palette-group">{header}</div> : null}
                  <button
                    type="button"
                    role="option"
                    aria-selected={cursor === i}
                    className={`palette-item${cursor === i ? " cursor" : ""}`}
                    onMouseEnter={() => setCursor(i)}
                    onClick={() => {
                      item.go();
                      onClose();
                    }}
                  >
                    {item.photo ? (
                      <Avatar name={item.label} photo={item.photo} size={30} />
                    ) : (
                      <span className="palette-ico" aria-hidden="true">
                        {item.group === "Products" ? "▦" : item.group === "Plans" ? "✦" : "→"}
                      </span>
                    )}
                    <span className="palette-label">{item.label}</span>
                    <span className="palette-hint">{item.hint}</span>
                  </button>
                </div>
              );
            })
          )}
        </div>
        <div className="palette-foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
          <span><kbd>↵</kbd> open</span>
          <span><kbd>⌘K</kbd> anywhere</span>
        </div>
      </div>
    </div>
  );
}

function Notifications() {
  const { state, markNotificationsRead } = useDesk();
  const [open, setOpen] = useState(false);
  const unread = state.notifications.filter((n) => !n.read).length;
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="notif-wrap" ref={ref}>
      <button
        type="button"
        className="icon-btn notif-btn"
        aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
        aria-expanded={open}
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next && unread > 0) setTimeout(markNotificationsRead, 900);
        }}
      >
        <span aria-hidden="true">♪</span>
        {unread > 0 ? <span className="notif-badge">{unread}</span> : null}
      </button>
      {open ? (
        <div className="notif-panel" role="menu" aria-label="Notifications">
          <div className="notif-head">
            <b>On the desk</b>
            <span>{unread > 0 ? `${unread} new` : "all caught up"}</span>
          </div>
          {state.notifications.length === 0 ? (
            <p className="notif-empty">Quiet. Suspiciously quiet. Sales will land here.</p>
          ) : (
            <ul>
              {state.notifications.slice(0, 8).map((n, i) => (
                <li key={n.id} className={n.read ? "" : "unread"} style={{ animationDelay: `${i * 50}ms` }}>
                  <span className={`activity-dot dot-${n.kind}`} aria-hidden="true">
                    {n.kind === "payment" ? "$" : n.kind === "churn" ? "!" : n.kind === "refund" ? "↩" : "✦"}
                  </span>
                  <div>
                    <div className="txt">{n.text}</div>
                    <div className="det">{n.detail}</div>
                  </div>
                  <span className="when">{n.when}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { state, resetDemo } = useDesk();
  const [signedInAs, setSignedInAs] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    try {
      setSignedInAs(window.localStorage.getItem(AUTH_KEY));
    } catch {
      setSignedInAs(null);
    }
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function signOut() {
    try {
      window.localStorage.removeItem(AUTH_KEY);
    } catch {
      // ignore
    }
    router.push("/login");
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <Link href="/" aria-label="LaunchDesk home">
          <Brand sub="Subscription desk" />
        </Link>
        <div className="workspace-chip">
          <strong>{state.workspace.name}</strong>
          <span>
            {state.workspace.plan} plan · {signedInAs ?? "demo visitor"}
          </span>
          <span className="workspace-tagline">{state.workspace.tagline}</span>
        </div>
        <button type="button" className="search-trigger" onClick={() => setPaletteOpen(true)}>
          <span aria-hidden="true">⌕</span> Search the desk
          <kbd>⌘K</kbd>
        </button>
        <nav className="side-nav" aria-label="Workspace">
          {NAV.map((item, i) => {
            const active =
              item.href === "/app" ? pathname === "/app" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? "active" : undefined}
                style={{ animationDelay: `${i * 70}ms` }}
                aria-current={active ? "page" : undefined}
              >
                <span className="ico" aria-hidden="true">{item.icon}</span>
                {item.label}
                {item.href === "/app/subscribers" &&
                state.subscribers.some((s) => s.status === "past_due") ? (
                  <span className="nav-alert" aria-label="past due subscribers">
                    {state.subscribers.filter((s) => s.status === "past_due").length}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-foot">
          <p>
            Demo workspace — changes save in your browser. Reset any time to
            restore Inês&apos;s seeded store.
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button className="btn btn-ghost btn-sm" onClick={resetDemo}>
              Reset demo
            </button>
            <button className="btn btn-ghost btn-sm" onClick={signOut}>
              Sign out
            </button>
          </div>
        </div>
      </aside>
      <main className="main">
        <div className="app-topbar">
          <button type="button" className="search-trigger grow" onClick={() => setPaletteOpen(true)}>
            <span aria-hidden="true">⌕</span> Search subscribers, products, plans…
            <kbd>⌘K</kbd>
          </button>
          <Notifications />
        </div>
        <div className="demo-banner" role="note">
          <span>
            <strong>Free demo mode.</strong> Inês&apos;s seeded store, saved locally
            in your browser — checkout, refunds and exports all work, nothing is charged.
          </span>
          <button className="btn btn-ghost btn-sm" onClick={resetDemo}>
            Reset data
          </button>
        </div>
        {children}
      </main>
      {paletteOpen ? <CommandPalette onClose={() => setPaletteOpen(false)} /> : null}
    </div>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <DeskProvider>
      <Shell>{children}</Shell>
    </DeskProvider>
  );
}
