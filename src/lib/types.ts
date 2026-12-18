export type PlanStatus = "live" | "draft" | "archived";
export type SubscriberStatus =
  | "active"
  | "trialing"
  | "past_due"
  | "paused"
  | "canceled";
export type Role = "Owner" | "Admin" | "Member";

export interface Product {
  id: string;
  name: string;
  tagline: string;
  kind: string;
  status: PlanStatus;
  accent: string;
  photo: string;
  photoAlt: string;
  /** Creator's own note shown on the shelf, e.g. "Vol. 3 drops in Feb". */
  note?: string;
}

export interface Plan {
  id: string;
  productId: string;
  name: string;
  price: number; // per interval, in workspace currency
  interval: "month" | "year";
  features: string[];
  status: PlanStatus;
  trialDays: number;
}

export interface PaymentRecord {
  id: string;
  label: string;
  amount: number; // negative for refunds
  when: string;
  status: "paid" | "failed" | "refunded" | "trial";
}

export interface Subscriber {
  id: string;
  name: string;
  email: string;
  productId: string;
  planId: string;
  status: SubscriberStatus;
  mrr: number; // monthly-equivalent revenue
  joined: string; // ISO date
  renewal: string; // ISO date
  country: string;
  city?: string;
  photo?: string;
  /** Human detail: "upgraded in Nov", "card expires 01/27", … */
  note?: string;
  lastPaid?: string;
  cardLast4?: string;
  /** Tiny payment-history sparkline values. */
  spark?: number[];
  payments?: PaymentRecord[];
  refundedTotal?: number;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: "active" | "invited";
  joined: string;
  note?: string;
}

export interface ActivityItem {
  id: string;
  text: string;
  detail: string;
  when: string;
  kind: "signup" | "payment" | "churn" | "plan" | "team" | "email" | "refund" | "discount";
}

export interface AppNotification {
  id: string;
  text: string;
  detail: string;
  when: string;
  read: boolean;
  kind: ActivityItem["kind"];
}

export interface DiscountCode {
  id: string;
  code: string;
  percentOff: number;
  expires: string; // ISO date
  maxUses: number;
  uses: number;
  status: "live" | "paused" | "expired";
  note?: string;
}

export interface Workspace {
  name: string;
  tagline: string;
  plan: "Starter" | "Growth" | "Scale";
  currency: string; // ISO code, e.g. USD / EUR / GBP
  taxRate: number; // percent, shown at checkout
  payoutEmail: string;
  emailReceipts: boolean;
  dunningEmails: boolean;
  trialReminders: boolean;
}

export interface DeskState {
  products: Product[];
  plans: Plan[];
  subscribers: Subscriber[];
  team: TeamMember[];
  activity: ActivityItem[];
  notifications: AppNotification[];
  discounts: DiscountCode[];
  refundsThisMonth: number;
  workspace: Workspace;
}
