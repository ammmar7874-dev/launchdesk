import type { DeskState } from "./types";

const img = (id: string, w = 900) =>
  `https://images.unsplash.com/photo-${id}?q=80&w=${w}&auto=format&fit=crop`;
const face = (id: string) => img(id, 160);

/**
 * Seeded demo store — Inês Duarte sells Lightroom presets, a Notion
 * template and lo-fi sample loops from her bedroom in Porto.
 * December 2026. Active MRR sums to exactly $341.92.
 * Mirrors db/seed.sql.
 */
export const seedState: DeskState = {
  workspace: {
    name: "Duarte Presets & co.",
    tagline:
      "Lightroom presets, one stubborn Notion template and lo-fi loops — made in a bedroom in Porto.",
    plan: "Growth",
    currency: "USD",
    taxRate: 23,
    payoutEmail: "ines@duartepresets.example",
    emailReceipts: true,
    dunningEmails: true,
    trialReminders: true,
  },
  products: [
    {
      id: "prod-presets",
      name: "Salt & Grain — Lightroom Presets Vol. 2",
      tagline: "38 faded-film presets I built shooting the Douro at 6am. Mobile + desktop, with the before/afters.",
      kind: "Lightroom presets",
      status: "live",
      accent: "#db3e97",
      photo: img("1516035069371-29a1b244cc32"),
      photoAlt: "Film camera resting on a creator's desk",
      note: "Vol. 3 is half shot — Foz do Douro in fog.",
    },
    {
      id: "prod-notion",
      name: "Second Brain, But Messy",
      tagline: "The Notion template I actually use: client work, preset drops, invoices, and a page just called 'ugh'.",
      kind: "Notion template",
      status: "live",
      accent: "#f2e8cf",
      photo: img("1499750310107-5fef28a66643"),
      photoAlt: "Notebook, laptop and coffee on a small desk",
      note: "Monthly drops: one new page, one fix, no fluff.",
    },
    {
      id: "prod-loops",
      name: "Lo-fi Loops Vol. 3 — Sample Pack",
      tagline: "140 dusty loops recorded off my dad's old turntable. New pack every month, stems included.",
      kind: "Music samples",
      status: "live",
      accent: "#ffb454",
      photo: img("1470225620780-dba8ba36b745"),
      photoAlt: "DJ mixer and headphones under warm light",
      note: "December pack: rain on the studio window, literally.",
    },
    {
      id: "prod-figma",
      name: "Figma Auto-Layout Survival Kit",
      tagline: "27 components that don't explode when the client changes the headline. Built after one too many 2am fixes.",
      kind: "Figma kit",
      status: "live",
      accent: "#8fd3ff",
      photo: img("1561070791-2526d30994b5"),
      photoAlt: "Design tools and colour charts in a flat-lay",
      note: "Team plan = you + your editor, that's it.",
    },
    {
      id: "prod-porto",
      name: "Porto After Dark — Street Presets",
      tagline: "Neon, wet cobblestone, sodium lamps. Still testing on my own night walks — waitlist only for now.",
      kind: "Lightroom presets",
      status: "draft",
      accent: "#ff8a7a",
      photo: img("1519501025264-65ba15a82390"),
      photoAlt: "City street at night with wet pavement reflections",
      note: "Launching when I stop tweaking the greens.",
    },
  ],
  plans: [
    { id: "plan-presets-club", productId: "prod-presets", name: "Preset Club", price: 9, interval: "month", features: ["All 38 presets", "New mini-pack monthly", "Mobile DNG files"], status: "live", trialDays: 7 },
    { id: "plan-presets-year", productId: "prod-presets", name: "Preset Club, yearly", price: 83, interval: "year", features: ["Everything in monthly", "Vol. 3 included at launch", "Price locked forever"], status: "live", trialDays: 7 },
    { id: "plan-notion-drops", productId: "prod-notion", name: "Template + monthly drops", price: 14.5, interval: "month", features: ["Full template", "One new page a month", "Setup video (12 min, no intro music)"], status: "live", trialDays: 14 },
    { id: "plan-notion-year", productId: "prod-notion", name: "Template, yearly", price: 135, interval: "year", features: ["Everything in monthly", "Invoice page pack", "Price locked forever"], status: "live", trialDays: 14 },
    { id: "plan-loops-bedroom", productId: "prod-loops", name: "Bedroom producer", price: 27, interval: "month", features: ["140 loops a month", "Stems included", "Royalty-free, forever"], status: "live", trialDays: 0 },
    { id: "plan-loops-studio", productId: "prod-loops", name: "Studio license", price: 47, interval: "month", features: ["Everything in Bedroom", "Use in client work", "Full back catalogue"], status: "live", trialDays: 0 },
    { id: "plan-loops-year", productId: "prod-loops", name: "Bedroom, yearly", price: 219, interval: "year", features: ["Everything in Bedroom", "Two months on me", "Price locked forever"], status: "live", trialDays: 0 },
    { id: "plan-figma-solo", productId: "prod-figma", name: "Solo seat", price: 11, interval: "month", features: ["27 components", "Quarterly updates", "Commercial use"], status: "live", trialDays: 7 },
    { id: "plan-figma-team", productId: "prod-figma", name: "You + your editor", price: 23.5, interval: "month", features: ["2 seats", "Shared library", "Commercial use"], status: "live", trialDays: 7 },
    { id: "plan-porto-waitlist", productId: "prod-porto", name: "Waitlist price (locked)", price: 12, interval: "month", features: ["Launch-day access", "Waitlist price forever"], status: "draft", trialDays: 0 },
  ],
  subscribers: [
    { id: "sub-01", name: "Beatriz Lemos", email: "bia@lemosfoto.example", productId: "prod-presets", planId: "plan-presets-year", status: "active", mrr: 6.92, joined: "2026-02-03", renewal: "2027-02-03", country: "Portugal", city: "Lisbon", photo: face("1494790108377-be9c29b29330"), note: "Here since Vol. 1 — still on the old yearly price, never raised it", lastPaid: "3 Feb, 09:12", cardLast4: "4417", spark: [6.92, 6.92, 6.92, 6.92, 6.92, 6.92] },
    { id: "sub-02", name: "Callum Reid", email: "callum@reidbeats.example", productId: "prod-loops", planId: "plan-loops-studio", status: "active", mrr: 47, joined: "2026-04-18", renewal: "2027-01-18", country: "United Kingdom", city: "Glasgow", photo: face("1500648767791-00dcc994a43e"), note: "Upgraded from Bedroom in Nov after a sync placement", lastPaid: "18 Dec, 02:47", cardLast4: "9021", spark: [27, 27, 27, 27, 47, 47] },
    { id: "sub-03", name: "Marta Kowalczyk", email: "marta@kowalczyk.example", productId: "prod-notion", planId: "plan-notion-drops", status: "active", mrr: 14.5, joined: "2026-03-27", renewal: "2026-12-27", country: "Poland", city: "Kraków", photo: face("1438761681033-6461ffad8d80"), note: "Asks for the invoice in EUR every quarter — accountant reasons", lastPaid: "27 Nov, 11:03", cardLast4: "7780", spark: [14.5, 14.5, 14.5, 14.5, 14.5, 14.5] },
    { id: "sub-04", name: "Diego Fuentes", email: "diego@fuentesui.example", productId: "prod-figma", planId: "plan-figma-team", status: "active", mrr: 23.5, joined: "2026-06-09", renewal: "2027-01-09", country: "Spain", city: "Valencia", photo: face("1507003211169-0a1dd7228f2d"), note: "Second seat is his editor, Lucía", lastPaid: "9 Dec, 18:22", cardLast4: "3310", spark: [11, 11, 23.5, 23.5, 23.5, 23.5] },
    { id: "sub-05", name: "Anouk Verhoeven", email: "anouk@verhoeven.example", productId: "prod-presets", planId: "plan-presets-club", status: "active", mrr: 9, joined: "2026-08-21", renewal: "2026-12-21", country: "Netherlands", city: "Utrecht", photo: face("1544005313-94ddf0286df2"), note: "Found me via the Douro sunrise preset breakdown", lastPaid: "21 Nov, 07:58", cardLast4: "6654", spark: [9, 9, 9, 9, 9] },
    { id: "sub-06", name: "Freya Lindqvist", email: "freya@lindqvist.example", productId: "prod-notion", planId: "plan-notion-year", status: "active", mrr: 11.25, joined: "2026-01-19", renewal: "2027-01-19", country: "Sweden", city: "Gothenburg", photo: face("1531123897727-8f129e1688ce"), note: "Subscriber #3. Sent me a photo of her desk setup in March", lastPaid: "19 Jan, 10:40", cardLast4: "2219", spark: [11.25, 11.25, 11.25, 11.25, 11.25, 11.25] },
    { id: "sub-07", name: "Rafael Costa", email: "rafa@costaudio.example", productId: "prod-loops", planId: "plan-loops-bedroom", status: "active", mrr: 27, joined: "2026-05-30", renewal: "2026-12-30", country: "Brazil", city: "São Paulo", photo: face("1472099645785-5658abf4ff4e"), note: "Pays a day early, every month, like clockwork", lastPaid: "29 Nov, 23:15", cardLast4: "8842", spark: [27, 27, 27, 27, 27, 27] },
    { id: "sub-08", name: "Chloe Bennett", email: "chloe@bennettbrand.example", productId: "prod-figma", planId: "plan-figma-solo", status: "active", mrr: 11, joined: "2026-09-12", renewal: "2027-01-12", country: "United Kingdom", city: "Bristol", photo: face("1517841905240-472988babdf9"), note: "Card expires 01/27 — update-card email queued", lastPaid: "12 Dec, 14:06", cardLast4: "5106", spark: [11, 11, 11, 11] },
    { id: "sub-09", name: "Kenji Watanabe", email: "kenji@watanabe.example", productId: "prod-presets", planId: "plan-presets-club", status: "active", mrr: 9, joined: "2026-07-04", renewal: "2027-01-04", country: "Japan", city: "Kyoto", photo: face("1539571696357-5a69c17a67c6"), note: "Uses Salt & Grain on film scans, not digital — respect", lastPaid: "4 Dec, 01:19", cardLast4: "7731", spark: [9, 9, 9, 9, 9, 9] },
    { id: "sub-10", name: "Ingrid Sørensen", email: "ingrid@sorensen.example", productId: "prod-notion", planId: "plan-notion-drops", status: "active", mrr: 14.5, joined: "2026-10-02", renewal: "2027-01-02", country: "Norway", city: "Bergen", photo: face("1580489944761-15a19d654956"), note: "Came in on the STUDENT35 code, stayed at full price", lastPaid: "2 Dec, 08:44", cardLast4: "1198", spark: [9.43, 14.5, 14.5] },
    { id: "sub-11", name: "Yusuf Demir", email: "yusuf@demirloops.example", productId: "prod-loops", planId: "plan-loops-year", status: "active", mrr: 18.25, joined: "2026-02-24", renewal: "2027-02-24", country: "Türkiye", city: "Istanbul", photo: face("1560250097-0b93528c311a"), note: "Yearly since February — first big prepay, I cried a bit", lastPaid: "24 Feb, 16:37", cardLast4: "6027", spark: [18.25, 18.25, 18.25, 18.25, 18.25, 18.25] },
    { id: "sub-12", name: "Amélie Fournier", email: "amelie@fournier.example", productId: "prod-figma", planId: "plan-figma-solo", status: "active", mrr: 11, joined: "2026-11-15", renewal: "2026-12-15", country: "France", city: "Lyon", photo: face("1573496359142-b8d87734a5a2"), note: "Renewed 15 Dec while I was asleep — best kind", lastPaid: "15 Dec, 03:52", cardLast4: "9914", spark: [11, 11] },
    { id: "sub-13", name: "Piotr Nowak", email: "piotr@nowakops.example", productId: "prod-notion", planId: "plan-notion-drops", status: "active", mrr: 14.5, joined: "2026-06-22", renewal: "2026-12-22", country: "Poland", city: "Warsaw", photo: face("1556157382-97eda2d62296"), note: "Runs his whole agency of two on the 'ugh' page", lastPaid: "22 Nov, 12:28", cardLast4: "4473", spark: [14.5, 14.5, 14.5, 14.5, 14.5, 14.5] },
    { id: "sub-14", name: "Lucia Romano", email: "lucia@romanosound.example", productId: "prod-loops", planId: "plan-loops-bedroom", status: "active", mrr: 27, joined: "2026-08-08", renewal: "2027-01-08", country: "Italy", city: "Naples", photo: face("1487412720507-e7ab37603c6f"), note: "Sampled the rain loop in a track that hit 40k plays", lastPaid: "8 Dec, 20:11", cardLast4: "2260", spark: [27, 27, 27, 27, 27] },
    { id: "sub-15", name: "Henrik Dahl", email: "henrik@dahlstudio.example", productId: "prod-figma", planId: "plan-figma-team", status: "active", mrr: 23.5, joined: "2026-03-11", renewal: "2026-12-11", country: "Denmark", city: "Aarhus", photo: face("1506794778202-cad84cf45f1d"), note: "Second seat: his intern. Pays on the 11th, never late", lastPaid: "11 Dec, 09:30", cardLast4: "3358", spark: [23.5, 23.5, 23.5, 23.5, 23.5, 23.5] },
    { id: "sub-16", name: "Sofia Almeida", email: "sofia@almeidashoots.example", productId: "prod-loops", planId: "plan-loops-bedroom", status: "active", mrr: 27, joined: "2026-09-26", renewal: "2026-12-26", country: "Portugal", city: "Porto", photo: face("1534528741775-53994a69daeb"), note: "Lives three streets away. We trade presets for loops", lastPaid: "26 Nov, 19:47", cardLast4: "8810", spark: [27, 27, 27] },
    { id: "sub-17", name: "Caspar Lind", email: "caspar@lindmusic.example", productId: "prod-loops", planId: "plan-loops-studio", status: "active", mrr: 47, joined: "2026-10-17", renewal: "2026-12-17", country: "Sweden", city: "Malmö", photo: face("1519085360753-af0119f7cbe7"), note: "Studio license for client ads — renews today", lastPaid: "17 Nov, 13:05", cardLast4: "6649", spark: [47, 47] },
    { id: "sub-18", name: "Nadia Benali", email: "nadia@benali.example", productId: "prod-notion", planId: "plan-notion-drops", status: "trialing", mrr: 14.5, joined: "2026-12-05", renewal: "2026-12-19", country: "France", city: "Marseille", photo: face("1524504388940-b1c1722653e1"), note: "Trial ends in 2 days — opened the template 9 times", lastPaid: "—", cardLast4: "7023", spark: [0, 0] },
    { id: "sub-19", name: "Oliver Grant", email: "ollie@grantshoots.example", productId: "prod-presets", planId: "plan-presets-club", status: "trialing", mrr: 9, joined: "2026-12-16", renewal: "2026-12-23", country: "United Kingdom", city: "Leeds", photo: face("1463453091185-61582044d556"), note: "Started trial at 1:12am after the fog photo post", lastPaid: "—", cardLast4: "5541", spark: [0] },
    { id: "sub-20", name: "Petra Horvat", email: "petra@horvatui.example", productId: "prod-figma", planId: "plan-figma-solo", status: "trialing", mrr: 11, joined: "2026-12-14", renewal: "2026-12-21", country: "Croatia", city: "Zagreb", photo: face("1488426862026-3ee34a7d66df"), note: "Trial ends 21 Dec — asked about team seats already", lastPaid: "—", cardLast4: "2297", spark: [0] },
    { id: "sub-21", name: "Gareth Hughes", email: "gareth@hughesbeats.example", productId: "prod-loops", planId: "plan-loops-bedroom", status: "past_due", mrr: 27, joined: "2026-07-19", renewal: "2026-12-14", country: "United Kingdom", city: "Cardiff", photo: face("1472099645785-5658abf4ff4e"), note: "Card declined 14 Dec — new card arriving, he emailed first", lastPaid: "14 Nov, 10:02", cardLast4: "1186", spark: [27, 27, 27, 27, 0] },
    { id: "sub-22", name: "Mina Park", email: "mina@parknotes.example", productId: "prod-notion", planId: "plan-notion-drops", status: "past_due", mrr: 14.5, joined: "2026-08-29", renewal: "2026-12-12", country: "South Korea", city: "Seoul", photo: face("1517841905240-472988babdf9"), note: "Bank blocked the foreign charge — retry scheduled", lastPaid: "12 Nov, 22:41", cardLast4: "9034", spark: [14.5, 14.5, 14.5, 0] },
    { id: "sub-23", name: "Elif Kaya", email: "elif@kaya.example", productId: "prod-presets", planId: "plan-presets-club", status: "paused", mrr: 9, joined: "2026-05-14", renewal: "2027-01-14", country: "Türkiye", city: "Ankara", photo: face("1529626455594-4ff0802cfb7e"), note: "Paused while travelling until mid-January", lastPaid: "14 Nov, 06:18", cardLast4: "3372", spark: [9, 9, 9, 9, 0, 0] },
    { id: "sub-24", name: "Bruno Silva", email: "bruno@silvadesign.example", productId: "prod-figma", planId: "plan-figma-solo", status: "canceled", mrr: 11, joined: "2026-04-06", renewal: "2026-11-06", country: "Portugal", city: "Coimbra", photo: face("1500648767791-00dcc994a43e"), note: "Canceled in Nov — got an in-house job, no longer freelancing", lastPaid: "6 Oct, 15:54", cardLast4: "7759", spark: [11, 11, 11, 11, 11, 0] },
    { id: "sub-25", name: "Hanna Weiss", email: "hanna@weiss.example", productId: "prod-notion", planId: "plan-notion-drops", status: "canceled", mrr: 14.5, joined: "2026-02-15", renewal: "2026-10-15", country: "Germany", city: "Munich", photo: face("1544005313-94ddf0286df2"), note: "Canceled in Oct — said the template outgrew her, kindly", lastPaid: "15 Sep, 08:09", cardLast4: "4412", spark: [14.5, 14.5, 14.5, 14.5, 0] },
  ],
  team: [
    { id: "tm-01", name: "Inês Duarte", email: "demo@launchdesk.app", role: "Owner", status: "active", joined: "2026-01-09", note: "Makes the presets, answers the DMs" },
    { id: "tm-02", name: "Rita Pires", email: "rita@duartepresets.example", role: "Admin", status: "active", joined: "2026-03-02", note: "Cousin. Edits the before/afters, keeps me honest" },
    { id: "tm-03", name: "Leo Martins", email: "leo@duartepresets.example", role: "Member", status: "active", joined: "2026-09-05", note: "Weekend support, paid in loops" },
    { id: "tm-04", name: "Teresa Vale", email: "teresa@vale.example", role: "Member", status: "invited", joined: "2026-12-13", note: "Accountant — invited to see payouts only" },
  ],
  activity: [
    { id: "act-01", text: "Oliver Grant started a Preset Club trial", detail: "Leeds · 1:12am, right after the fog photo post", when: "Yesterday, 01:12", kind: "signup" },
    { id: "act-02", text: "Amélie Fournier renewed", detail: "Figma Survival Kit · $11.00 · while I was asleep", when: "15 Dec, 03:52", kind: "payment" },
    { id: "act-03", text: "Gareth Hughes' card was declined", detail: "Lo-fi Loops · $27.00 · he emailed before the retry did", when: "14 Dec, 10:02", kind: "churn" },
    { id: "act-04", text: "Refunded one Preset Club month", detail: "Bought twice by accident — refunded same day, $9.00", when: "11 Dec", kind: "refund" },
    { id: "act-05", text: "Callum Reid upgraded to Studio", detail: "Lo-fi Loops · $27 → $47 after a sync placement", when: "28 Nov", kind: "plan" },
    { id: "act-06", text: "Teresa Vale was invited", detail: "Role: Member · payouts view for tax season", when: "13 Dec", kind: "team" },
  ],
  notifications: [
    { id: "ntf-01", text: "Trial ending in 2 days", detail: "Nadia Benali · Second Brain, But Messy", when: "2h ago", read: false, kind: "signup" },
    { id: "ntf-02", text: "Payment failed", detail: "Gareth Hughes · $27.00 · retry scheduled", when: "3 days ago", read: false, kind: "churn" },
    { id: "ntf-03", text: "Renewal landed", detail: "Amélie Fournier · $11.00", when: "2 days ago", read: true, kind: "payment" },
    { id: "ntf-04", text: "Card expiring soon", detail: "Chloe Bennett's card ends 01/27", when: "4 days ago", read: true, kind: "plan" },
  ],
  discounts: [
    { id: "disc-01", code: "PORTO20", percentOff: 20, expires: "2027-01-31", maxUses: 200, uses: 37, status: "live", note: "In the bio link since November" },
    { id: "disc-02", code: "STUDENT35", percentOff: 35, expires: "2027-06-30", maxUses: 500, uses: 112, status: "live", note: "Proof by vibes — has not been abused yet" },
    { id: "disc-03", code: "FOGGYFRIDAY", percentOff: 50, expires: "2026-11-29", maxUses: 100, uses: 100, status: "expired", note: "Black Friday, but make it Porto weather" },
  ],
  refundsThisMonth: 9,
};

/** Monthly recurring revenue, Jan–Dec 2026. Dec = active subscriber sum. */
export const revenueSeries = [
  { month: "Jan", mrr: 87.5 },
  { month: "Feb", mrr: 104.17 },
  { month: "Mar", mrr: 121.83 },
  { month: "Apr", mrr: 138.5 },
  { month: "May", mrr: 159.25 },
  { month: "Jun", mrr: 171.67 },
  { month: "Jul", mrr: 196.5 },
  { month: "Aug", mrr: 214.83 },
  { month: "Sep", mrr: 238.17 },
  { month: "Oct", mrr: 271.5 },
  { month: "Nov", mrr: 316.4 },
  { month: "Dec", mrr: 341.92 },
];

export const DEMO_EMAIL = "demo@launchdesk.app";
export const DEMO_PASSWORD = "demo1234";
