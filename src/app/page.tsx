"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Avatar,
  Brand,
  Counter,
  HandArrow,
  Reveal,
  Sparkline,
} from "@/components/bits";
import { seedState } from "@/lib/seed";

const img = (id: string, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?q=80&w=${w}&auto=format&fit=crop`;

const FEED_POOL = [
  { who: "Oliver in Leeds", what: "started a Preset Club trial", amt: "free for 7 days", place: "1:12am" },
  { who: "Amélie in Lyon", what: "renewed the Figma kit", amt: "+$11.00", place: "while I slept" },
  { who: "Caspar in Malmö", what: "renewed Studio loops", amt: "+$47.00", place: "today" },
  { who: "Anouk in Utrecht", what: "renewed Preset Club", amt: "+$9.00", place: "before coffee" },
  { who: "Petra in Zagreb", what: "started a Figma kit trial", amt: "free for 7 days", place: "asked about team seats" },
  { who: "Rafael in São Paulo", what: "renewed Bedroom loops, a day early again", amt: "+$27.00", place: "like clockwork" },
  { who: "Ingrid in Bergen", what: "renewed the Notion template", amt: "+$14.50", place: "full price now" },
  { who: "Kenji in Kyoto", what: "renewed Preset Club", amt: "+$9.00", place: "for film scans" },
];

const RECEIPT = [
  "DUARTE PRESETS & CO. — PORTO",
  "Callum R. · Studio loops · $47.00 ✓",
  "Amélie F. · Figma kit · $11.00 ✓",
  "Oliver G. · Preset trial · $0.00",
  "Rafael C. · Bedroom loops · $27.00 ✓",
  "Marta K. · Notion drops · $14.50 ✓",
  "Gareth H. · card declined · retry Fri",
  "Beatriz L. · yearly presets · $83.00 ✓",
  "Nadia B. · trial ends in 2 days",
  "thank you, come again ✦",
];

const MONTH = [
  { day: "Dec 1", title: "Rent day", body: "€612 leaves the account. MRR is $316.40 and climbing — for the first time the desk covers rent before I even wake up.", tag: "$316.40 MRR" },
  { day: "Dec 3", title: "Fog over the Douro", body: "Posted the 6am fog photo with the preset breakdown. 41 saves, 3 trials by lunch. Oliver signed up at 1:12am.", tag: "+3 trials" },
  { day: "Dec 9", title: "December loop pack ships", body: "Rain on my studio window, chopped into 140 loops. Lucia sampled one the same evening.", tag: "140 loops" },
  { day: "Dec 12", title: "A bank in Seoul says no", body: "Mina's card got blocked as a 'foreign charge'. LaunchDesk queued the retry and sent the polite email — I didn't have to DM anyone.", tag: "retry queued" },
  { day: "Dec 15", title: "Renewal while asleep", body: "Amélie's $11 landed at 3:52am. Woke up to the notification and a cat on my keyboard.", tag: "+$11.00" },
  { day: "Dec 17", title: "Today", body: "17 paying subscribers, $341.92/mo, one paused traveller, two trials ending this week. The desk hums. I make presets.", tag: "$341.92/mo" },
];

const BORING = [
  {
    id: "retries",
    label: "Failed cards",
    title: "The awkward email, sent for you",
    body: "When Gareth's card declined on the 14th, he actually emailed me first — because the retry notice he got was polite, not threatening. Retries run on a sensible schedule, and the update-card link just works.",
    rows: [
      ["Gareth Hughes · Cardiff", "$27.00 declined", "retry Fri"],
      ["Mina Park · Seoul", "$14.50 blocked by bank", "retry queued"],
      ["Chloe Bennett · Bristol", "card expires 01/27", "nudge scheduled"],
    ],
  },
  {
    id: "trials",
    label: "Trials",
    title: "Trials that convert themselves",
    body: "Nadia opened the template 9 times this week. She gets one reminder two days before the first charge — not five. Oliver's 1:12am trial started while I was asleep and will convert the same way.",
    rows: [
      ["Nadia Benali · Marseille", "trial ends in 2 days", "opened 9×"],
      ["Petra Horvat · Zagreb", "trial ends 21 Dec", "asked about seats"],
      ["Oliver Grant · Leeds", "trial ends 23 Dec", "started 1:12am"],
    ],
  },
  {
    id: "receipts",
    label: "Receipts & tax",
    title: "Receipts Marta's accountant accepts",
    body: "Every charge sends a proper receipt with VAT broken out at the rate I set in Settings. Marta asks for hers in EUR every quarter; it takes me ten seconds now, not a Sunday.",
    rows: [
      ["Marta Kowalczyk · Kraków", "EUR invoice, quarterly", "sent ✓"],
      ["VAT rate", "23% (Portugal)", "set once"],
      ["Refunds", "$9.00 this month", "one double-buy"],
    ],
  },
  {
    id: "exports",
    label: "Your data",
    title: "Leave whenever. Take everyone.",
    body: "One click exports every subscriber and every month of revenue as CSV. No hostage negotiations, no 'contact support to cancel'. If the desk ever stops earning its keep, the list is yours.",
    rows: [
      ["subscribers.csv", "25 people, all fields", "1 click"],
      ["revenue-2026.csv", "Jan $87.50 → Dec $341.92", "1 click"],
      ["Discount codes", "PORTO20 · STUDENT35", "you control them"],
    ],
  },
];

const NOTES = [
  {
    text: "I sell presets from my bedroom in Porto. LaunchDesk is the first tool that feels like it was made by someone who also has a cat on their keyboard.",
    name: "Inês Duarte",
    role: "That's me. This is my actual desk ↑",
    rotate: "-2deg",
  },
  {
    text: "The retry email is so polite my subscriber apologised to ME. I just check the desk with coffee and go back to making loops.",
    name: "Rita Pires",
    role: "Edits the before/afters · Porto",
    rotate: "1.6deg",
  },
  {
    text: "Switched my icon pack over in an afternoon. Yearly plans alone paid for the drawing tablet. Twice, actually.",
    name: "Diego Fuentes",
    role: "Figma kit subscriber · Valencia",
    rotate: "-1.2deg",
  },
];

const COMPARE: { label: string; tiers: [string, string, string] }[] = [
  { label: "Products on the shelf", tiers: ["1", "Unlimited", "Unlimited"] },
  { label: "Subscribers", tiers: ["Up to 50", "Up to 1,000", "Unlimited"] },
  { label: "Free trials & discount codes", tiers: ["✓", "✓", "✓"] },
  { label: "Failed-card retries + polite emails", tiers: ["—", "✓", "✓"] },
  { label: "Team roles (Owner/Admin/Member)", tiers: ["—", "✓", "✓"] },
  { label: "CSV export of everything", tiers: ["✓", "✓", "✓"] },
  { label: "Custom checkout domain", tiers: ["—", "—", "✓"] },
  { label: "API access", tiers: ["—", "—", "✓"] },
];

const FAQ = [
  {
    q: "I'm one person selling one thing. Is this overkill?",
    a: "That's exactly who it's for. The free Starter plan covers one product and 50 subscribers — my whole first year would have fit. You upgrade when renewals start paying a real bill, not before.",
  },
  {
    q: "What happens when a subscriber's card fails?",
    a: "LaunchDesk retries on a sensible schedule and emails them a polite update-card link. In the demo you can watch it happen: Gareth's $27 retry flips him back to active, with progress, and the MRR updates.",
  },
  {
    q: "Can I change prices without angering existing subscribers?",
    a: "Yes — price edits apply to new subscribers. Beatriz still pays the old $83 yearly preset price from February; I never raised it on her, and the desk keeps it that way automatically.",
  },
  {
    q: "Is the demo real? Can I break it?",
    a: "It's a seeded store (mine, December 2026) running entirely in your browser. Add plans, refund people, run a checkout, export the CSVs — then reset it. Nothing is charged and no card is contacted.",
  },
  {
    q: "What if I want to leave?",
    a: "Export subscribers and revenue as CSV in one click, cancel in two. Your list was always yours; the desk just keeps it tidy.",
  },
];

export default function LandingPage() {
  const [yearly, setYearly] = useState(false);
  const [feed, setFeed] = useState(() => FEED_POOL.slice(0, 4).map((f, i) => ({ ...f, key: `seed-${i}`, ago: ["just now", "12 min ago", "1h ago", "this morning"][i] })));
  const [feedPaused, setFeedPaused] = useState(false);
  const feedIdx = useRef(4);
  const [shelfId, setShelfId] = useState("prod-presets");
  const [boringId, setBoringId] = useState("retries");
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    if (feedPaused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      setFeed((prev) => {
        const next = FEED_POOL[feedIdx.current % FEED_POOL.length];
        feedIdx.current += 1;
        const shifted = prev.map((f, i) => ({
          ...f,
          ago: ["just now", "a minute ago", "12 min ago", "1h ago", "this morning"][i + 1] ?? "earlier",
        }));
        return [{ ...next, key: `feed-${feedIdx.current}`, ago: "just now" }, ...shifted].slice(0, 4);
      });
    }, 3600);
    return () => clearInterval(t);
  }, [feedPaused]);

  const active = seedState.subscribers.filter((s) => s.status === "active");
  const mrr = Math.round(active.reduce((sum, s) => sum + s.mrr, 0) * 100) / 100;
  const rowIds = ["sub-02", "sub-18", "sub-01", "sub-08"];
  const previewRows = rowIds
    .map((id) => seedState.subscribers.find((s) => s.id === id)!)
    .filter(Boolean);
  const productName = (id: string) => seedState.products.find((p) => p.id === id)?.name ?? id;
  const shelf = seedState.products.find((p) => p.id === shelfId) ?? seedState.products[0];
  const shelfPlans = seedState.plans.filter((p) => p.productId === shelf.id);
  const shelfSubs = seedState.subscribers.filter(
    (s) => s.productId === shelf.id && s.status !== "canceled",
  ).length;
  const boring = BORING.find((b) => b.id === boringId) ?? BORING[0];
  const prices = useMemo(
    () => [
      { name: "Starter", monthly: 0, yearly: 0, note: "Your first product, your first fifty people." },
      { name: "Growth", monthly: 19, yearly: 16, note: "What I pay. Retries + roles earn it back." },
      { name: "Scale", monthly: 49, yearly: 39, note: "A whole shelf, a whole team." },
    ],
    [],
  );

  return (
    <>
      <header className="topbar">
        <div className="wrap topbar-inner">
          <Link href="/" aria-label="LaunchDesk home">
            <Brand />
          </Link>
          <nav className="topnav" aria-label="Main">
            <a href="#shelf">The shelf</a>
            <a href="#month">A month</a>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
            <Link href="/app">Live demo</Link>
          </nav>
          <div className="topbar-actions">
            <Link className="btn btn-ghost btn-sm" href="/login">
              Sign in
            </Link>
            <Link className="btn btn-accent btn-sm" href="/login">
              Open my desk <span className="arr">→</span>
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* ---------- Hero: Inês's desk ---------- */}
        <section className="hero">
          <div className="hero-glow" aria-hidden="true" />
          <div className="wrap">
            <div className="hero-grid">
              <div>
                <span className="sticker load-in" style={{ transform: "rotate(-2deg)" }}>
                  ✦ Printed monthly in Porto — presets · templates · loops
                </span>
                <h1>
                  <span className="line">
                    <span style={{ animationDelay: "0.05s" }}>Made once,</span>
                  </span>
                  <span className="line">
                    <span className="outline" style={{ animationDelay: "0.16s" }}>paid</span>{" "}
                    <span className="lime-word" style={{ animationDelay: "0.24s" }}>monthly.</span>
                  </span>
                </h1>
                <p className="hero-lede load-in" style={{ animationDelay: "0.35s" }}>
                  I&apos;m Inês. I sell Lightroom presets, a Notion template and
                  lo-fi loops from my bedroom in Porto. LaunchDesk is the desk
                  that turns those one-off sales into <b>$341.92 every month</b> —
                  renewals, retries and receipts handled while I make the next thing.
                </p>
                <div className="hero-cta load-in" style={{ animationDelay: "0.45s" }}>
                  <Link className="btn btn-accent" href="/login">
                    Poke around my desk <span className="arr">→</span>
                  </Link>
                  <a className="btn btn-ghost" href="#shelf">
                    See the shelf
                  </a>
                </div>
                <p className="hero-note load-in" style={{ animationDelay: "0.55s" }}>
                  <span className="dot-live" aria-hidden="true" />
                  Demo store, real-shaped numbers: 17 paying subscribers, 3 on
                  trial, 2 cards being retried. No card required to look.
                </p>

                <div
                  className="order-feed load-in"
                  style={{ animationDelay: "0.65s" }}
                  onMouseEnter={() => setFeedPaused(true)}
                  onMouseLeave={() => setFeedPaused(false)}
                  onFocus={() => setFeedPaused(true)}
                  onBlur={() => setFeedPaused(false)}
                  aria-label="Live order feed from the demo store"
                >
                  <div className="order-feed-head">
                    <span className="dot-live" aria-hidden="true" />
                    Orders landing on the desk
                    <span className="order-feed-hint">{feedPaused ? "paused — take your time" : "live"}</span>
                  </div>
                  <ul>
                    {feed.map((f) => (
                      <li key={f.key} className="feed-item">
                        <span className="feed-who">{f.who}</span>
                        <span className="feed-what">{f.what}</span>
                        <span className="feed-amt">{f.amt}</span>
                        <span className="feed-ago">{f.ago}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="collage" aria-label="Inês's desk and the LaunchDesk revenue card">
                <figure className="collage-photo taped" style={{ margin: 0 }}>
                  <span className="tape tape-a" aria-hidden="true" />
                  <span className="tape tape-b" aria-hidden="true" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img("1499750310107-5fef28a66643")}
                    alt="Notebook, laptop and coffee on a small bedroom desk in Porto"
                  />
                  <figcaption>the actual desk · Porto, 6:04am</figcaption>
                </figure>

                <span className="hand-note hand-note-a">
                  this desk pays rent
                  <HandArrow />
                </span>
                <span className="sticker sticker-float sticker-sale" style={{ transform: "rotate(3deg)" }}>
                  +$47 · Caspar renewed
                </span>
                <span className="sticker sticker-cream sticker-float sticker-trial" style={{ transform: "rotate(-4deg)" }}>
                  trial ends in 2 days ◐
                </span>

                <div className="spin-badge" aria-hidden="true">
                  <svg viewBox="0 0 100 100">
                    <defs>
                      <path id="circlePath" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
                    </defs>
                    <text fill="#1c2a6b" fontSize="10.5" fontWeight="700" letterSpacing="2.5">
                      <textPath href="#circlePath">PRINTED MONTHLY · RUN № 214 ·</textPath>
                    </text>
                  </svg>
                  <span className="core">✦</span>
                </div>

                <div className="desk-card">
                  <div className="desk-card-head">
                    <div>
                      <div className="mrr-label">Monthly recurring revenue</div>
                      <div className="mrr">
                        <Counter value={mrr} prefix="$" decimals={2} />
                        <small> /mo</small>
                      </div>
                      <div className="mrr-sub">17 paying · 3 on trial · $9 refunded in Dec</div>
                    </div>
                    <span className="badge badge-active">▲ 8.1% in Dec</span>
                  </div>
                  <div className="preview-rows">
                    {previewRows.map((s, i) => (
                      <div
                        className={`preview-row rich${s.status === "trialing" ? " preview-row-hot" : ""}`}
                        key={s.id}
                        style={{ animationDelay: `${0.55 + i * 0.13}s` }}
                      >
                        <Avatar name={s.name} photo={s.photo} size={38} />
                        <div className="preview-main">
                          <div className="who">
                            {s.name} <span className="who-city">· {s.city}</span>
                          </div>
                          <div className="what">{productName(s.productId)}</div>
                          <div className="preview-note">{s.note}</div>
                        </div>
                        <div className="preview-side">
                          <span className="amt">
                            {s.status === "trialing" ? "trial" : `$${s.mrr.toFixed(2)}/mo`}
                          </span>
                          <Sparkline values={s.spark} width={54} height={18} />
                          <span className="preview-paid">
                            {s.status === "trialing" ? "ends in 2 days" : `paid ${s.lastPaid}`}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="desk-card-foot">
                    …and 21 more people, from Kyoto to Cardiff.{" "}
                    <Link href="/app/subscribers">Meet them all →</Link>
                  </p>
                </div>
              </div>
            </div>

            <div className="hero-stats load-in" style={{ animationDelay: "0.75s" }}>
              <div className="hero-stat">
                <div className="num"><Counter value={87.5} prefix="$" decimals={2} /></div>
                <div className="cap">January MRR — three subscribers and hope</div>
              </div>
              <div className="hero-stat">
                <div className="num"><Counter value={341.92} prefix="$" decimals={2} /></div>
                <div className="cap">December MRR — rent, covered</div>
              </div>
              <div className="hero-stat">
                <div className="num"><Counter value={25} /></div>
                <div className="cap">People on the desk, 11 countries</div>
              </div>
              <div className="hero-stat">
                <div className="num"><Counter value={2} /></div>
                <div className="cap">Cancellations all year. Both kind.</div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Receipt tape ---------- */}
        <div className="receipt-band" aria-label="Recent receipts from the demo store">
          <div className="receipt-track">
            {[0, 1].map((copy) => (
              <span key={copy} aria-hidden={copy === 1} className="receipt-copy">
                {RECEIPT.map((item) => (
                  <span key={`${copy}-${item}`} className="receipt-item">
                    {item}
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>

        {/* ---------- The shelf ---------- */}
        <section className="section" id="shelf">
          <div className="wrap">
            <Reveal>
              <span className="section-kicker">Pass 01 · On the counter</span>
              <h2>
                Five things I made. <span className="lime-word">One pays rent.</span>
              </h2>
              <p className="lede">
                Scroll the shelf, tap a product — prices, plans and subscriber
                counts are the live seeded numbers from the demo store.
              </p>
            </Reveal>
          </div>
          <div className="shelf-scroll" role="listbox" aria-label="Products on the shelf">
            {seedState.products.map((p, i) => {
              const plans = seedState.plans.filter((pl) => pl.productId === p.id);
              const cheapest = plans.length ? plans.reduce((a, b) => (a.price <= b.price ? a : b)) : null;
              const subs = seedState.subscribers.filter(
                (s) => s.productId === p.id && s.status !== "canceled",
              ).length;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="option"
                  aria-selected={shelfId === p.id}
                  className={`shelf-card${shelfId === p.id ? " selected" : ""}`}
                  style={{ transform: `rotate(${[-1.4, 1.1, -0.7, 1.5, -1.8][i % 5]}deg)` }}
                  onClick={() => setShelfId(p.id)}
                >
                  <span className="tape tape-card" aria-hidden="true" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.photo} alt={p.photoAlt} loading="lazy" />
                  <span className="shelf-kind">{p.kind}</span>
                  <span className="shelf-name">{p.name}</span>
                  <span className="shelf-foot">
                    <span>
                      from <b>${cheapest?.price}</b>
                      <small>/{cheapest?.interval === "year" ? "yr" : "mo"}</small>
                    </span>
                    <span>{p.status === "draft" ? "waitlist" : `${subs} subscribers`}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="wrap">
            <div className="shelf-detail" key={shelf.id}>
              <div>
                <span className={`badge badge-${shelf.status}`}>{shelf.status}</span>
                <h3>{shelf.name}</h3>
                <p>{shelf.tagline}</p>
                {shelf.note ? <p className="shelf-note">✎ {shelf.note}</p> : null}
              </div>
              <ul className="shelf-plans">
                {shelfPlans.map((pl) => (
                  <li key={pl.id}>
                    <span>
                      <b>{pl.name}</b>
                      <small>
                        {pl.trialDays > 0 ? `${pl.trialDays}-day free trial · ` : ""}
                        {pl.features[0]}
                      </small>
                    </span>
                    <span className="shelf-price">
                      ${pl.price}
                      <small>/{pl.interval === "year" ? "year" : "month"}</small>
                    </span>
                  </li>
                ))}
              </ul>
              <Link className="btn btn-accent" href="/app/products">
                Edit it in the demo <span className="arr">→</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ---------- A month in the life ---------- */}
        <section className="section" id="month" style={{ paddingTop: 8 }}>
          <div className="wrap">
            <Reveal>
              <span className="section-kicker">Pass 02 · December, in print</span>
              <h2>
                December, <span className="outline">on the desk</span>
              </h2>
              <p className="lede">
                Not a funnel diagram — the actual month, rent day to today.
              </p>
            </Reveal>
            <ol className="month-line">
              {MONTH.map((m, i) => (
                <Reveal as="li" key={m.day} delay={i * 90} className="month-item">
                  <span className="month-day">{m.day}</span>
                  <div className="month-card" style={{ transform: `rotate(${i % 2 ? 0.8 : -0.8}deg)` }}>
                    <h3>{m.title}</h3>
                    <p>{m.body}</p>
                    <span className="month-tag">{m.tag}</span>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- The boring bits ---------- */}
        <section className="section" style={{ paddingTop: 8 }}>
          <div className="wrap">
            <Reveal>
              <span className="section-kicker">Pass 03 · The boring bits</span>
              <h2>
                Handled, so I can <span className="lime-word">make things</span>
              </h2>
            </Reveal>
            <div className="boring-tabs" role="tablist" aria-label="How LaunchDesk handles the boring bits">
              {BORING.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  role="tab"
                  aria-selected={boringId === b.id}
                  className={`boring-tab${boringId === b.id ? " active" : ""}`}
                  onClick={() => setBoringId(b.id)}
                >
                  {b.label}
                </button>
              ))}
            </div>
            <div className="boring-panel" key={boring.id}>
              <div>
                <h3>{boring.title}</h3>
                <p>{boring.body}</p>
                <Link href="/app" className="boring-link">
                  See it in the demo <span className="arr">→</span>
                </Link>
              </div>
              <ul className="boring-rows">
                {boring.rows.map(([a, b, c], i) => (
                  <li key={a} style={{ animationDelay: `${i * 90}ms` }}>
                    <span>{a}</span>
                    <span>{b}</span>
                    <b>{c}</b>
                  </li>
                ))}
              </ul>
            </div>

            <div className="sticky-notes">
              {NOTES.map((n, i) => (
                <Reveal key={n.name} delay={i * 120}>
                  <figure className="sticky-note" style={{ transform: `rotate(${n.rotate})` }}>
                    <span className="tape tape-card" aria-hidden="true" />
                    <blockquote>“{n.text}”</blockquote>
                    <figcaption>
                      <b>{n.name}</b>
                      <span>{n.role}</span>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Pricing comparison ---------- */}
        <section className="section" id="pricing" style={{ paddingTop: 8 }}>
          <div className="wrap">
            <Reveal>
              <span className="section-kicker">Pass 04 · Ticket stubs</span>
              <h2>
                Free until it <span className="lime-word">pays for itself</span>
              </h2>
              <p className="lede">
                I&apos;m on Growth at $19 — the retries alone recover more than
                that most months. Yearly knocks roughly two months off.
              </p>
            </Reveal>

            <Reveal>
              <div className="billing-toggle simple" role="group" aria-label="Billing period">
                <button type="button" className={!yearly ? "active" : ""} aria-pressed={!yearly} onClick={() => setYearly(false)}>
                  Monthly
                </button>
                <button type="button" className={yearly ? "active" : ""} aria-pressed={yearly} onClick={() => setYearly(true)}>
                  Yearly<span className="save-tag">save ~17%</span>
                </button>
              </div>
            </Reveal>

            <Reveal>
              <div className="compare-wrap">
                <table className="compare">
                  <thead>
                    <tr>
                      <th scope="col"><span className="sr-only">Feature</span></th>
                      {prices.map((t) => (
                        <th key={t.name} scope="col" className={t.name === "Growth" ? "compare-featured" : ""}>
                          <span className="compare-name">{t.name}</span>
                          <span className="compare-price">
                            <span className="roll" key={yearly ? t.yearly : t.monthly}>
                              ${yearly ? t.yearly : t.monthly}
                            </span>
                            <small>/mo{yearly && t.monthly > 0 ? ", billed yearly" : ""}</small>
                          </span>
                          <span className="compare-note">{t.note}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {COMPARE.map((row) => (
                      <tr key={row.label}>
                        <th scope="row">{row.label}</th>
                        {row.tiers.map((v, i) => (
                          <td key={i} className={i === 1 ? "compare-featured" : ""}>
                            {v}
                          </td>
                        ))}
                      </tr>
                    ))}
                    <tr className="compare-cta">
                      <td />
                      {prices.map((t) => (
                        <td key={t.name} className={t.name === "Growth" ? "compare-featured" : ""}>
                          <Link className={`btn btn-sm ${t.name === "Growth" ? "btn-accent" : "btn-ghost"}`} href="/login">
                            {t.monthly === 0 ? "Start free" : `Try ${t.name}`}
                          </Link>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section className="section" id="faq" style={{ paddingTop: 8 }}>
          <div className="wrap faq-wrap">
            <Reveal>
              <span className="section-kicker">Contents · Asked in my DMs</span>
              <h2>
                Honest <span className="outline">answers</span>
              </h2>
            </Reveal>
            <div className="faq-list">
              {FAQ.map((f, i) => (
                <Reveal key={f.q} delay={i * 70}>
                  <div className={`faq-item${openFaq === i ? " open" : ""}`}>
                    <button
                      type="button"
                      className="faq-q"
                      aria-expanded={openFaq === i}
                      onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                    >
                      {f.q}
                      <span className="faq-plus" aria-hidden="true">+</span>
                    </button>
                    <div className="faq-a" hidden={openFaq !== i}>
                      <p>{f.a}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- CTA note ---------- */}
        <section className="section" style={{ paddingTop: 8 }}>
          <div className="wrap">
            <Reveal>
              <div className="cta-note">
                <span className="tape tape-a" aria-hidden="true" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="cta-note-photo"
                  src={img("1516035069371-29a1b244cc32", 700)}
                  alt="Film camera on Inês's desk"
                  loading="lazy"
                />
                <div>
                  <h2>Come sit at the desk.</h2>
                  <p>
                    Twenty-five subscribers, five products, one declined card
                    waiting for its retry. Everything in the demo works —
                    checkout, refunds, exports, the lot. Break it, then reset it.
                  </p>
                  <Link className="btn" href="/login">
                    Open the free demo <span className="arr">→</span>
                  </Link>
                  <p className="cta-sign">— Inês, Porto (demo login is on the sign-in page)</p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer-inner">
          <Brand sub="Subscription desk" />
          <nav className="foot-links" aria-label="Footer">
            <a href="#shelf">The shelf</a>
            <a href="#month">A month</a>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
            <Link href="/login">Sign in</Link>
          </nav>
          <Link href="/app">
            Open live demo <span className="arr">→</span>
          </Link>
          <div className="colophon">
            <span>Printed in Porto · Run № 214 · Two drums, three inks, one desk</span>
            <span className="inks" aria-label="Inks: federal blue, riso pink, riso green">
              <i style={{ background: "#f8f9f6" }} /><i style={{ background: "#db3e97" }} /><i style={{ background: "#00a95c" }} />
              Federal blue / Riso pink / Riso green
            </span>
            <span>LaunchDesk demo · Next.js + TypeScript + PostgreSQL-ready · Runs free</span>
          </div>
        </div>
      </footer>
    </>
  );
}
