"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Avatar, Sparkline, StatusBadge } from "@/components/bits";
import { fmtDate, useDesk, useMoney } from "@/lib/store";
import type { PaymentRecord, Subscriber } from "@/lib/types";

/** Deterministic payment history derived from joined/renewal dates. */
function historyFor(sub: Subscriber, planPrice: number, interval: string): PaymentRecord[] {
  const stored = sub.payments ?? [];
  const rows: PaymentRecord[] = [];
  const amount = interval === "year" ? planPrice : sub.mrr;
  const renewal = new Date(`${sub.renewal}T00:00:00`);
  const joined = new Date(`${sub.joined}T00:00:00`);
  const stepMonths = interval === "year" ? 12 : 1;
  let cursor = new Date(renewal);
  cursor.setMonth(cursor.getMonth() - stepMonths);
  let guard = 0;
  while (cursor >= joined && guard < 6) {
    const label = cursor.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    const isLatest = guard === 0;
    rows.push({
      id: `hist-${sub.id}-${guard}`,
      label:
        sub.status === "past_due" && isLatest
          ? "Charge declined — bank said no"
          : interval === "year"
            ? "Yearly renewal"
            : "Monthly renewal",
      amount,
      when: label,
      status: sub.status === "past_due" && isLatest ? "failed" : "paid",
    });
    cursor = new Date(cursor);
    cursor.setMonth(cursor.getMonth() - stepMonths);
    guard += 1;
  }
  if (sub.status === "trialing") {
    rows.unshift({
      id: `hist-${sub.id}-trial`,
      label: `Free trial started — first charge ${fmtDate(sub.renewal)}`,
      amount: 0,
      when: fmtDate(sub.joined),
      status: "trial",
    });
  } else if (rows.length < 6) {
    rows.push({
      id: `hist-${sub.id}-join`,
      label: "First charge after signup",
      amount,
      when: fmtDate(sub.joined),
      status: "paid",
    });
  }
  return [...stored, ...rows];
}

export function SubscriberDrawer({
  sub,
  onClose,
  showToast,
}: {
  sub: Subscriber;
  onClose: () => void;
  showToast: (msg: string, undo?: () => void) => void;
}) {
  const { state, setSubscriberStatus, refundSubscriber, undoRefund, logActivity } = useDesk();
  const fmt = useMoney();
  const [emailOpen, setEmailOpen] = useState(false);
  const [retrying, setRetrying] = useState(0); // 0 idle, 1..100 progress
  const product = state.products.find((p) => p.id === sub.productId);
  const plan = state.plans.find((p) => p.id === sub.planId);
  const live = state.subscribers.find((s) => s.id === sub.id) ?? sub;
  const history = useMemo(
    () => historyFor(live, plan?.price ?? live.mrr, plan?.interval ?? "month"),
    [live, plan],
  );
  const paidTotal = history
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + p.amount, 0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function changeStatus(next: Subscriber["status"], verb: string) {
    const prev = live.status;
    setSubscriberStatus(live.id, next);
    showToast(`${live.name} ${verb}.`, () => setSubscriberStatus(live.id, prev));
  }

  function retryPayment() {
    if (retrying > 0) return;
    setRetrying(8);
    const tick = setInterval(() => {
      setRetrying((v) => {
        const next = v + Math.round(9 + Math.random() * 14);
        if (next >= 100) {
          clearInterval(tick);
          setTimeout(() => {
            setRetrying(0);
            setSubscriberStatus(live.id, "active", "Retry worked — card went through on the second attempt");
            showToast(`Retry worked — ${fmt(live.mrr)} collected from ${live.name}.`);
          }, 250);
          return 100;
        }
        return next;
      });
    }, 180);
  }

  function refund() {
    const amount = plan?.interval === "year" ? plan.price : live.mrr;
    refundSubscriber(live.id, amount);
    showToast(`Refunded ${fmt(amount)} to ${live.name}'s card ···· ${live.cardLast4 ?? "—"}.`, () =>
      undoRefund(live.id, amount),
    );
  }

  return (
    <div className="drawer-backdrop" role="presentation" onClick={onClose}>
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label={`${live.name} details`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-head">
          <div className="drawer-person">
            <Avatar name={live.name} photo={live.photo} size={54} />
            <div>
              <h2>{live.name}</h2>
              <p>
                {live.email} · {live.city ? `${live.city}, ` : ""}
                {live.country}
              </p>
              <p className="drawer-since">
                Subscriber since {fmtDate(live.joined)} · card ···· {live.cardLast4 ?? "—"}
              </p>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close details">
            ✕
          </button>
        </div>

        <div className="drawer-status">
          <StatusBadge status={live.status} />
          <span>
            <b>{product?.name}</b> · {plan?.name}
          </span>
          <span className="drawer-mrr">
            {fmt(live.mrr)}
            <small>/mo</small>
          </span>
          <Sparkline values={live.spark} />
        </div>
        {live.note ? <p className="drawer-note">“{live.note}”</p> : null}

        <dl className="kv drawer-kv">
          <div>
            <dt>{live.status === "trialing" ? "Trial ends" : live.status === "canceled" ? "Ended" : "Next renewal"}</dt>
            <dd>{fmtDate(live.renewal)}</dd>
          </div>
          <div>
            <dt>Last paid</dt>
            <dd>{live.lastPaid ?? "—"}</dd>
          </div>
          <div>
            <dt>Paid so far (shown)</dt>
            <dd>{fmt(Math.round(paidTotal * 100) / 100)}</dd>
          </div>
          <div>
            <dt>Refunded</dt>
            <dd>{live.refundedTotal ? fmt(live.refundedTotal) : "Nothing — good"}</dd>
          </div>
        </dl>

        <div className="drawer-actions">
          {live.status === "past_due" ? (
            <button className="btn btn-accent btn-sm" onClick={retryPayment} disabled={retrying > 0}>
              {retrying > 0 ? `Retrying… ${retrying}%` : "Retry payment now"}
            </button>
          ) : null}
          {live.status === "trialing" ? (
            <button className="btn btn-accent btn-sm" onClick={() => changeStatus("active", "converted to paid")}>
              Convert to paid
            </button>
          ) : null}
          {live.status === "active" ? (
            <button className="btn btn-ghost btn-sm" onClick={() => changeStatus("paused", "paused — no charges until they resume")}>
              Pause subscription
            </button>
          ) : null}
          {live.status === "paused" ? (
            <button className="btn btn-accent btn-sm" onClick={() => changeStatus("active", "resumed")}>
              Resume subscription
            </button>
          ) : null}
          <button className="btn btn-ghost btn-sm" onClick={() => setEmailOpen(true)}>
            Email {live.name.split(" ")[0]}
          </button>
          {live.status !== "trialing" && live.status !== "canceled" ? (
            <button className="btn btn-ghost btn-sm" onClick={refund}>
              Refund last payment
            </button>
          ) : null}
          {live.status !== "canceled" ? (
            <button className="btn btn-ghost btn-sm btn-danger" onClick={() => changeStatus("canceled", "canceled at period end")}>
              Cancel
            </button>
          ) : (
            <button className="btn btn-accent btn-sm" onClick={() => changeStatus("active", "reactivated — welcome back")}>
              Reactivate
            </button>
          )}
        </div>
        {retrying > 0 ? (
          <div className="retry-bar" role="progressbar" aria-valuenow={retrying} aria-valuemin={0} aria-valuemax={100} aria-label="Retrying payment">
            <span style={{ width: `${retrying}%` }} />
          </div>
        ) : null}

        <h3 className="drawer-subhead">Payment history</h3>
        <ol className="pay-timeline">
          {history.map((p, i) => (
            <li key={p.id} className={`pay-${p.status}`} style={{ animationDelay: `${i * 60}ms` }}>
              <span className="pay-dot" aria-hidden="true">
                {p.status === "paid" ? "✓" : p.status === "failed" ? "!" : p.status === "refunded" ? "↩" : "◐"}
              </span>
              <div>
                <div className="pay-label">{p.label}</div>
                <div className="pay-when">{p.when}</div>
              </div>
              <span className="pay-amt">
                {p.amount === 0 ? "Free" : `${p.amount < 0 ? "−" : ""}${fmt(Math.abs(p.amount))}`}
              </span>
            </li>
          ))}
        </ol>
      </aside>

      {emailOpen ? (
        <EmailModal
          sub={live}
          onClose={() => setEmailOpen(false)}
          onSend={(subject) => {
            logActivity({
              text: `Emailed ${live.name}`,
              detail: `“${subject}” · logged to activity (demo, nothing sent)`,
              kind: "email",
            });
            setEmailOpen(false);
            showToast(`Email to ${live.name} logged — demo mode, nothing actually sent.`);
          }}
        />
      ) : null}
    </div>
  );
}

function EmailModal({
  sub,
  onClose,
  onSend,
}: {
  sub: Subscriber;
  onClose: () => void;
  onSend: (subject: string) => void;
}) {
  const first = sub.name.split(" ")[0];
  const templates = [
    {
      label: "Card update nudge",
      subject: `Quick one, ${first} — your card needs a refresh`,
      body: `Hi ${first},\n\nYour last payment didn't go through (banks do this sometimes). Update your card here and you're all set — no need to reply.\n\nThanks for sticking around,\nInês`,
    },
    {
      label: "Trial ending",
      subject: `Your trial ends soon, ${first}`,
      body: `Hi ${first},\n\nYour trial wraps up in a couple of days. If it's been useful, do nothing and it rolls into the paid plan. If not, cancel in two clicks — no hard feelings.\n\nInês`,
    },
    {
      label: "Just checking in",
      subject: `How's it going, ${first}?`,
      body: `Hi ${first},\n\nNo pitch — just curious what you've been making with it lately. Reply with a link if you feel like it.\n\nInês`,
    },
  ];
  const [subject, setSubject] = useState(templates[0].subject);
  const [body, setBody] = useState(templates[0].body);
  const [error, setError] = useState<string | null>(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!subject.trim()) return setError("Give it a subject line.");
    if (body.trim().length < 10) return setError("Write a little more than that.");
    onSend(subject.trim());
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={`Email ${sub.name}`} onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>Email {first}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div className="chip-row" aria-label="Email templates">
          {templates.map((t) => (
            <button
              key={t.label}
              type="button"
              className={`chip${subject === t.subject ? " active" : ""}`}
              onClick={() => {
                setSubject(t.subject);
                setBody(t.body);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
        <form onSubmit={submit} noValidate>
          <div className="field">
            <label className="label" htmlFor="email-to">To</label>
            <input id="email-to" className="input" value={sub.email} readOnly />
          </div>
          <div className="field">
            <label className="label" htmlFor="email-subject">Subject</label>
            <input id="email-subject" className="input" value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>
          <div className="field">
            <label className="label" htmlFor="email-body">Message</label>
            <textarea id="email-body" className="textarea" rows={7} value={body} onChange={(e) => setBody(e.target.value)} />
          </div>
          {error ? <p className="error-text" role="alert">{error}</p> : null}
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Discard
            </button>
            <button type="submit" className="btn btn-accent">
              Send (demo) <span className="arr">→</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
