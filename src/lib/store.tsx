"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { seedState } from "./seed";
import type {
  ActivityItem,
  DeskState,
  DiscountCode,
  Plan,
  Product,
  Role,
  Subscriber,
  SubscriberStatus,
  TeamMember,
  Workspace,
} from "./types";

const STORAGE_KEY = "launchdesk-demo-v3";
export const AUTH_KEY = "launchdesk-demo-auth";

interface DeskContextValue {
  state: DeskState;
  hydrated: boolean;
  addPlan: (plan: Omit<Plan, "id">) => void;
  updatePlan: (id: string, patch: Partial<Plan>) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  setSubscriberStatus: (id: string, status: SubscriberStatus, note?: string) => void;
  addSubscriber: (sub: Omit<Subscriber, "id">) => string;
  removeSubscriber: (id: string) => void;
  refundSubscriber: (id: string, amount: number) => void;
  undoRefund: (id: string, amount: number) => void;
  logActivity: (item: Omit<ActivityItem, "id" | "when"> & { when?: string }) => void;
  addDiscount: (d: Omit<DiscountCode, "id" | "uses">) => void;
  updateDiscount: (id: string, patch: Partial<DiscountCode>) => void;
  removeDiscount: (id: string) => void;
  markNotificationsRead: () => void;
  inviteMember: (name: string, email: string, role: Role) => void;
  setMemberRole: (id: string, role: Role) => void;
  removeMember: (id: string) => void;
  updateWorkspace: (patch: Partial<Workspace>) => void;
  resetDemo: () => void;
}

const DeskContext = createContext<DeskContextValue | null>(null);

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function withEvent(
  s: DeskState,
  item: Omit<ActivityItem, "id" | "when"> & { when?: string },
): DeskState {
  const entry: ActivityItem = {
    id: uid("act"),
    when: item.when ?? "Just now",
    text: item.text,
    detail: item.detail,
    kind: item.kind,
  };
  return {
    ...s,
    activity: [entry, ...s.activity].slice(0, 40),
    notifications: [
      { id: uid("ntf"), text: entry.text, detail: entry.detail, when: "Just now", read: false, kind: entry.kind },
      ...s.notifications,
    ].slice(0, 30),
  };
}

export function DeskProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DeskState>(seedState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DeskState;
        if (parsed && Array.isArray(parsed.subscribers) && parsed.workspace && Array.isArray(parsed.discounts)) {
          setState(parsed);
        }
      }
    } catch {
      // Corrupt demo data: fall back to seed.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage full/blocked: demo keeps working in memory.
    }
  }, [state, hydrated]);

  const logActivity = useCallback<DeskContextValue["logActivity"]>((item) => {
    setState((s) => withEvent(s, item));
  }, []);

  const addPlan = useCallback((plan: Omit<Plan, "id">) => {
    setState((s) =>
      withEvent(
        { ...s, plans: [{ ...plan, id: uid("plan") }, ...s.plans] },
        { text: `Plan "${plan.name}" created`, detail: `${plan.price} / ${plan.interval}`, kind: "plan" },
      ),
    );
  }, []);

  const updatePlan = useCallback((id: string, patch: Partial<Plan>) => {
    setState((s) => ({
      ...s,
      plans: s.plans.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const updateProduct = useCallback((id: string, patch: Partial<Product>) => {
    setState((s) => ({
      ...s,
      products: s.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const setSubscriberStatus = useCallback(
    (id: string, status: SubscriberStatus, note?: string) => {
      setState((s) => {
        const sub = s.subscribers.find((x) => x.id === id);
        const next: DeskState = {
          ...s,
          subscribers: s.subscribers.map((x) =>
            x.id === id
              ? {
                  ...x,
                  status,
                  note: note ?? x.note,
                  lastPaid: status === "active" && x.status !== "active" ? "Just now" : x.lastPaid,
                  payments:
                    status === "active" && (x.status === "past_due" || x.status === "trialing")
                      ? [
                          { id: uid("pay"), label: x.status === "trialing" ? "First charge after trial" : "Retry succeeded", amount: x.mrr, when: "Just now", status: "paid" as const },
                          ...(x.payments ?? []),
                        ]
                      : x.payments,
                }
              : x,
          ),
        };
        if (!sub || sub.status === status) return next;
        const verb =
          status === "active"
            ? sub.status === "trialing"
              ? "converted to paid"
              : sub.status === "paused"
                ? "resumed"
                : "is active again"
            : status === "paused"
              ? "paused their subscription"
              : status === "canceled"
                ? "canceled"
                : `moved to ${status.replace("_", " ")}`;
        return withEvent(next, {
          text: `${sub.name} ${verb}`,
          detail: note ?? `${sub.city ?? sub.country} · ${sub.mrr}/mo`,
          kind: status === "canceled" ? "churn" : status === "active" ? "payment" : "signup",
        });
      });
    },
    [],
  );

  const addSubscriber = useCallback((sub: Omit<Subscriber, "id">) => {
    const id = uid("sub");
    setState((s) =>
      withEvent(
        { ...s, subscribers: [{ ...sub, id }, ...s.subscribers] },
        {
          text: `${sub.name} just subscribed`,
          detail: `${sub.city ?? sub.country} · ${sub.mrr}/mo${sub.status === "trialing" ? " after trial" : ""}`,
          kind: "signup",
        },
      ),
    );
    return id;
  }, []);

  const removeSubscriber = useCallback((id: string) => {
    setState((s) => ({ ...s, subscribers: s.subscribers.filter((x) => x.id !== id) }));
  }, []);

  const refundSubscriber = useCallback((id: string, amount: number) => {
    setState((s) => {
      const sub = s.subscribers.find((x) => x.id === id);
      const next: DeskState = {
        ...s,
        refundsThisMonth: Math.round((s.refundsThisMonth + amount) * 100) / 100,
        subscribers: s.subscribers.map((x) =>
          x.id === id
            ? {
                ...x,
                refundedTotal: Math.round(((x.refundedTotal ?? 0) + amount) * 100) / 100,
                payments: [
                  { id: uid("pay"), label: "Refund issued", amount: -amount, when: "Just now", status: "refunded" as const },
                  ...(x.payments ?? []),
                ],
              }
            : x,
        ),
      };
      return sub
        ? withEvent(next, { text: `Refunded ${sub.name}`, detail: `${amount} back to card ···· ${sub.cardLast4 ?? "—"}`, kind: "refund" })
        : next;
    });
  }, []);

  const undoRefund = useCallback((id: string, amount: number) => {
    setState((s) => ({
      ...s,
      refundsThisMonth: Math.max(0, Math.round((s.refundsThisMonth - amount) * 100) / 100),
      subscribers: s.subscribers.map((x) =>
        x.id === id
          ? {
              ...x,
              refundedTotal: Math.max(0, Math.round(((x.refundedTotal ?? 0) - amount) * 100) / 100),
              payments: (x.payments ?? []).filter(
                (p, i) => !(i === 0 && p.status === "refunded" && p.amount === -amount),
              ),
            }
          : x,
      ),
    }));
  }, []);

  const addDiscount = useCallback((d: Omit<DiscountCode, "id" | "uses">) => {
    setState((s) =>
      withEvent(
        { ...s, discounts: [{ ...d, id: uid("disc"), uses: 0 }, ...s.discounts] },
        { text: `Discount code ${d.code} created`, detail: `${d.percentOff}% off until ${d.expires}`, kind: "discount" },
      ),
    );
  }, []);

  const updateDiscount = useCallback((id: string, patch: Partial<DiscountCode>) => {
    setState((s) => ({
      ...s,
      discounts: s.discounts.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
  }, []);

  const removeDiscount = useCallback((id: string) => {
    setState((s) => ({ ...s, discounts: s.discounts.filter((d) => d.id !== id) }));
  }, []);

  const markNotificationsRead = useCallback(() => {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const inviteMember = useCallback((name: string, email: string, role: Role) => {
    const member: TeamMember = {
      id: uid("tm"),
      name,
      email,
      role,
      status: "invited",
      joined: new Date().toISOString().slice(0, 10),
    };
    setState((s) =>
      withEvent(
        { ...s, team: [...s.team, member] },
        { text: `${name} was invited`, detail: `Role: ${role}`, kind: "team" },
      ),
    );
  }, []);

  const setMemberRole = useCallback((id: string, role: Role) => {
    setState((s) => ({
      ...s,
      team: s.team.map((m) => (m.id === id && m.role !== "Owner" ? { ...m, role } : m)),
    }));
  }, []);

  const removeMember = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      team: s.team.filter((m) => m.id !== id || m.role === "Owner"),
    }));
  }, []);

  const updateWorkspace = useCallback((patch: Partial<Workspace>) => {
    setState((s) => ({ ...s, workspace: { ...s.workspace, ...patch } }));
  }, []);

  const resetDemo = useCallback(() => {
    setState(seedState);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo<DeskContextValue>(
    () => ({
      state,
      hydrated,
      addPlan,
      updatePlan,
      updateProduct,
      setSubscriberStatus,
      addSubscriber,
      removeSubscriber,
      refundSubscriber,
      undoRefund,
      logActivity,
      addDiscount,
      updateDiscount,
      removeDiscount,
      markNotificationsRead,
      inviteMember,
      setMemberRole,
      removeMember,
      updateWorkspace,
      resetDemo,
    }),
    [
      state, hydrated, addPlan, updatePlan, updateProduct, setSubscriberStatus,
      addSubscriber, removeSubscriber, refundSubscriber, undoRefund, logActivity,
      addDiscount, updateDiscount, removeDiscount, markNotificationsRead,
      inviteMember, setMemberRole, removeMember, updateWorkspace, resetDemo,
    ],
  );

  return <DeskContext.Provider value={value}>{children}</DeskContext.Provider>;
}

export function useDesk() {
  const ctx = useContext(DeskContext);
  if (!ctx) throw new Error("useDesk must be used inside DeskProvider");
  return ctx;
}

export function useMetrics() {
  const { state } = useDesk();
  return useMemo(() => {
    const by = (st: SubscriberStatus) => state.subscribers.filter((s) => s.status === st);
    const active = by("active");
    const trialing = by("trialing");
    const pastDue = by("past_due");
    const paused = by("paused");
    const canceled = by("canceled");
    const mrr = Math.round(active.reduce((sum, s) => sum + s.mrr, 0) * 100) / 100;
    const trialMrr = Math.round(trialing.reduce((sum, s) => sum + s.mrr, 0) * 100) / 100;
    return {
      mrr,
      arr: Math.round(mrr * 12 * 100) / 100,
      trialMrr,
      activeCount: active.length,
      trialingCount: trialing.length,
      pastDueCount: pastDue.length,
      pausedCount: paused.length,
      canceledCount: canceled.length,
      totalCount: state.subscribers.length,
      churnRate:
        state.subscribers.length > 0
          ? (canceled.length / state.subscribers.length) * 100
          : 0,
      arpu: active.length > 0 ? mrr / active.length : 0,
      refundsThisMonth: state.refundsThisMonth,
    };
  }, [state.subscribers, state.refundsThisMonth]);
}

export const money = (n: number, currency = "USD") =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: n % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });

/** Formatter bound to the workspace currency chosen in Settings. */
export function useMoney() {
  const { state } = useDesk();
  const currency = state.workspace.currency;
  return useCallback((n: number) => money(n, currency), [currency]);
}

export const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const monthLabel = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    month: "short",
    year: "2-digit",
  });
