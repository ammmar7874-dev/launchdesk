"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { StatusBadge, Toast, useToast } from "@/components/bits";
import { fmtDate, useDesk, useMoney } from "@/lib/store";
import { cardError, formatCardNumber, formatExpiry } from "@/lib/tools";
import type { DiscountCode, Plan, PlanStatus, Product } from "@/lib/types";

interface PlanDraft {
  productId: string;
  name: string;
  price: string;
  interval: "month" | "year";
  features: string;
  status: PlanStatus;
  trialDays: string;
}

const emptyDraft = (productId: string): PlanDraft => ({
  productId,
  name: "",
  price: "9",
  interval: "month",
  features: "",
  status: "live",
  trialDays: "7",
});

export default function ProductsPage() {
  const {
    state, addPlan, updatePlan, updateProduct, addSubscriber, removeSubscriber,
    addDiscount, updateDiscount, removeDiscount, logActivity,
  } = useDesk();
  const fmt = useMoney();
  const { toast, showToast, dismissToast } = useToast();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | PlanStatus>("all");
  const [sort, setSort] = useState<"subs" | "name" | "price">("subs");
  const [selectedId, setSelectedId] = useState(state.products[0]?.id ?? "");
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [creatingPlan, setCreatingPlan] = useState(false);
  const [draft, setDraft] = useState<PlanDraft>(() => emptyDraft(state.products[0]?.id ?? ""));
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodDraft, setProdDraft] = useState({ name: "", tagline: "", kind: "", note: "", status: "live" as PlanStatus });
  const [error, setError] = useState<string | null>(null);
  const checkoutRef = useRef<HTMLElement | null>(null);
  const discountRef = useRef<HTMLElement | null>(null);

  // Deep links from ⌘K / dashboard: ?highlight=, ?checkout=1, ?discounts=1
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const highlight = params.get("highlight");
    if (highlight && state.products.some((p) => p.id === highlight)) setSelectedId(highlight);
    if (params.get("checkout")) checkoutRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (params.get("discounts")) discountRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const subsByPlan = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of state.subscribers) {
      if (s.status === "active" || s.status === "trialing") {
        map.set(s.planId, (map.get(s.planId) ?? 0) + 1);
      }
    }
    return map;
  }, [state.subscribers]);

  const productName = (id: string) => state.products.find((p) => p.id === id)?.name ?? id;
  const selected = state.products.find((p) => p.id === selectedId) ?? state.products[0];

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = state.products.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (!q) return true;
      return [p.name, p.kind, p.tagline].join(" ").toLowerCase().includes(q);
    });
    const subsOf = (p: Product) =>
      state.plans.filter((pl) => pl.productId === p.id).reduce((n, pl) => n + (subsByPlan.get(pl.id) ?? 0), 0);
    const cheapest = (p: Product) =>
      Math.min(...state.plans.filter((pl) => pl.productId === p.id).map((pl) => pl.price), Infinity);
    return [...rows].sort((a, b) =>
      sort === "name" ? a.name.localeCompare(b.name) : sort === "price" ? cheapest(a) - cheapest(b) : subsOf(b) - subsOf(a),
    );
  }, [state.products, state.plans, query, statusFilter, sort, subsByPlan]);

  const visiblePlans = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.plans.filter((pl) => {
      if (statusFilter !== "all" && pl.status !== statusFilter) return false;
      if (!q) return true;
      return [pl.name, productName(pl.productId)].join(" ").toLowerCase().includes(q);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.plans, query, statusFilter]);

  function openCreatePlan(productId?: string) {
    setDraft(emptyDraft(productId ?? selected?.id ?? state.products[0]?.id ?? ""));
    setError(null);
    setCreatingPlan(true);
  }

  function openEditPlan(plan: Plan) {
    setDraft({
      productId: plan.productId,
      name: plan.name,
      price: String(plan.price),
      interval: plan.interval,
      features: plan.features.join(", "),
      status: plan.status,
      trialDays: String(plan.trialDays),
    });
    setError(null);
    setEditingPlan(plan);
  }

  function openEditProduct(p: Product) {
    setProdDraft({ name: p.name, tagline: p.tagline, kind: p.kind, note: p.note ?? "", status: p.status });
    setError(null);
    setEditingProduct(p);
  }

  function submitPlan(e: FormEvent) {
    e.preventDefault();
    const price = Number(draft.price);
    const trialDays = Number(draft.trialDays);
    if (!draft.name.trim()) return setError("Give the plan a name people would say out loud.");
    if (!draft.productId) return setError("Choose a product.");
    if (!Number.isFinite(price) || price < 0) return setError("Price must be a number, 0 or more.");
    if (!Number.isFinite(trialDays) || trialDays < 0 || trialDays > 90)
      return setError("Trial must be between 0 and 90 days.");
    const payload = {
      productId: draft.productId,
      name: draft.name.trim(),
      price: Math.round(price * 100) / 100,
      interval: draft.interval,
      features: draft.features.split(",").map((f) => f.trim()).filter(Boolean).slice(0, 6),
      status: draft.status,
      trialDays,
    };
    if (editingPlan) {
      const prev = editingPlan;
      updatePlan(editingPlan.id, payload);
      showToast(`Plan "${payload.name}" updated — storefront preview already shows it.`, () =>
        updatePlan(prev.id, prev),
      );
    } else {
      addPlan(payload);
      showToast(`Plan "${payload.name}" is on the shelf.`);
    }
    setCreatingPlan(false);
    setEditingPlan(null);
  }

  function submitProduct(e: FormEvent) {
    e.preventDefault();
    if (!editingProduct) return;
    if (!prodDraft.name.trim()) return setError("The product needs a name.");
    if (prodDraft.tagline.trim().length < 12)
      return setError("Tagline is a bit thin — say what it actually is.");
    const prev = editingProduct;
    updateProduct(prev.id, {
      name: prodDraft.name.trim(),
      tagline: prodDraft.tagline.trim(),
      kind: prodDraft.kind.trim() || prev.kind,
      note: prodDraft.note.trim(),
      status: prodDraft.status,
    });
    setSelectedId(prev.id);
    showToast(`"${prodDraft.name.trim()}" updated — the storefront preview changed with it.`, () =>
      updateProduct(prev.id, prev),
    );
    setEditingProduct(null);
  }

  const planModalOpen = creatingPlan || editingPlan !== null;
  const draftProduct = state.products.find((p) => p.id === draft.productId);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Products & plans</h1>
          <p className="sub">
            The shelf, the prices, the discount codes — and a checkout you can
            actually run. Edits show in the storefront preview instantly.
          </p>
        </div>
        <button className="btn btn-accent" onClick={() => openCreatePlan()}>
          + New plan
        </button>
      </div>

      <div className="toolbar">
        <input
          className="input"
          type="search"
          placeholder="Search products and plans… (try 'loops')"
          aria-label="Search products and plans"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select className="select" aria-label="Filter by status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "all" | PlanStatus)}>
          <option value="all">All statuses</option>
          <option value="live">Live</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
        <select className="select" aria-label="Sort products" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
          <option value="subs">Sort: most subscribers</option>
          <option value="price">Sort: cheapest first</option>
          <option value="name">Sort: name A–Z</option>
        </select>
      </div>

      {visibleProducts.length === 0 ? (
        <div className="empty">
          <strong>Nothing on the shelf matches</strong>
          <p>No product fits “{query}”. Clear the search or check the draft pile.</p>
          <div style={{ marginTop: 14 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => { setQuery(""); setStatusFilter("all"); }}>
              Clear search & filter
            </button>
          </div>
        </div>
      ) : (
        <section className="product-grid" aria-label="Products">
          {visibleProducts.map((p, i) => {
            const plans = state.plans.filter((pl) => pl.productId === p.id);
            const subs = plans.reduce((n, pl) => n + (subsByPlan.get(pl.id) ?? 0), 0);
            return (
              <article
                className={`product-card${selected?.id === p.id ? " selected" : ""}`}
                key={p.id}
                style={{ animationDelay: `${i * 90}ms` }}
              >
                <button type="button" className="product-photo-btn" onClick={() => setSelectedId(p.id)} aria-label={`Preview ${p.name} on the storefront`}>
                  <span className="product-photo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.photo} alt={p.photoAlt} loading="lazy" />
                    <StatusBadge status={p.status} />
                  </span>
                </button>
                <div className="product-body">
                  <h3>{p.name}</h3>
                  <p>{p.tagline}</p>
                  {p.note ? <p className="product-note">✎ {p.note}</p> : null}
                  <div className="foot">
                    <span className="kind">{p.kind}</span>
                    <span>{plans.length} plans · {subs} subscribers</span>
                  </div>
                  <div className="product-actions">
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => openEditProduct(p)}>
                      Edit product
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => openCreatePlan(p.id)}>
                      + Plan
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSelectedId(p.id)}>
                      Preview
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {selected ? (
        <StorefrontPreview
          product={selected}
          plans={state.plans.filter((pl) => pl.productId === selected.id)}
          subs={state.subscribers.filter((s) => s.productId === selected.id && s.status !== "canceled").length}
          storeName={state.workspace.name}
          fmt={fmt}
        />
      ) : null}

      <section aria-label="Plans" style={{ marginTop: 22 }}>
        <div className="panel-head">
          <h2>All plans</h2>
          <span className="sub">{visiblePlans.length} of {state.plans.length} plans</span>
        </div>
        {visiblePlans.length === 0 ? (
          <div className="empty">
            <strong>No plans match</strong>
            <p>Try a different search, or create the plan you were looking for.</p>
          </div>
        ) : (
          <div className="rows">
            {visiblePlans.map((plan, i) => (
              <div className="row-card wide" key={plan.id} style={{ animationDelay: `${Math.min(i, 10) * 60}ms` }}>
                <div className="row-main">
                  <div>
                    <div className="row-title">{plan.name}</div>
                    <div className="row-sub">{productName(plan.productId)}</div>
                    {plan.features.length > 0 ? (
                      <div className="feature-tags">
                        {plan.features.map((f) => (
                          <span key={f}>{f}</span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
                <div>
                  <span className="plan-price">
                    {fmt(plan.price)}
                    <span> / {plan.interval}</span>
                  </span>
                  <div className="row-sub">
                    {plan.trialDays > 0 ? `${plan.trialDays}-day free trial` : "No trial — pay today"}
                  </div>
                </div>
                <div className="row-meta">
                  <span><b>{subsByPlan.get(plan.id) ?? 0}</b> subscribers</span>
                  <StatusBadge status={plan.status} />
                </div>
                <div className="row-actions">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => openEditPlan(plan)}>
                    Edit plan
                  </button>
                  {plan.status !== "archived" ? (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => {
                        updatePlan(plan.id, { status: "archived" });
                        showToast(`Plan "${plan.name}" archived. Existing subscribers keep it.`, () =>
                          updatePlan(plan.id, { status: plan.status }),
                        );
                      }}
                    >
                      Archive
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => {
                        updatePlan(plan.id, { status: "live" });
                        showToast(`Plan "${plan.name}" is live again.`);
                      }}
                    >
                      Restore
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <CheckoutDemo
        sectionRef={checkoutRef}
        onSubscribed={(name, planLabel, id, discountId) => {
          showToast(`${name} subscribed to ${planLabel} — check Subscribers and the MRR.`, () => {
            removeSubscriber(id);
            if (discountId) {
              const d = state.discounts.find((x) => x.id === discountId);
              if (d) updateDiscount(d.id, { uses: Math.max(0, d.uses - 1) });
            }
          });
        }}
        addSubscriber={addSubscriber}
        updateDiscount={updateDiscount}
        logActivity={logActivity}
      />

      <DiscountCodes
        sectionRef={discountRef}
        addDiscount={addDiscount}
        updateDiscount={updateDiscount}
        removeDiscount={removeDiscount}
        showToast={showToast}
      />

      {planModalOpen ? (
        <div className="modal-backdrop" role="presentation" onClick={() => { setCreatingPlan(false); setEditingPlan(null); }}>
          <div className="modal modal-wide" role="dialog" aria-modal="true" aria-label={editingPlan ? "Edit plan" : "Create plan"} onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h2>{editingPlan ? "Edit plan" : "Create a plan"}</h2>
              <button className="icon-btn" onClick={() => { setCreatingPlan(false); setEditingPlan(null); }} aria-label="Close">✕</button>
            </div>
            <form onSubmit={submitPlan} noValidate>
              <div className="form-grid">
                <div className="field span-2">
                  <label className="label" htmlFor="plan-name">Plan name</label>
                  <input id="plan-name" className="input" placeholder="e.g. Preset Club" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                </div>
                <div className="field">
                  <label className="label" htmlFor="plan-product">Product</label>
                  <select id="plan-product" className="select" value={draft.productId} onChange={(e) => setDraft({ ...draft, productId: e.target.value })}>
                    {state.products.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label className="label" htmlFor="plan-status">Status</label>
                  <select id="plan-status" className="select" value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as PlanStatus })}>
                    <option value="live">Live</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div className="field">
                  <label className="label" htmlFor="plan-price">Price ({state.workspace.currency})</label>
                  <input id="plan-price" className="input" type="number" min="0" step="0.5" inputMode="decimal" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} />
                </div>
                <div className="field">
                  <label className="label" htmlFor="plan-interval">Billing interval</label>
                  <select id="plan-interval" className="select" value={draft.interval} onChange={(e) => setDraft({ ...draft, interval: e.target.value as "month" | "year" })}>
                    <option value="month">Monthly</option>
                    <option value="year">Yearly</option>
                  </select>
                </div>
                <div className="field">
                  <label className="label" htmlFor="plan-trial">Free trial (days)</label>
                  <input id="plan-trial" className="input" type="number" min="0" max="90" value={draft.trialDays} onChange={(e) => setDraft({ ...draft, trialDays: e.target.value })} />
                </div>
                <div className="field span-2">
                  <label className="label" htmlFor="plan-features">Features (comma separated)</label>
                  <textarea id="plan-features" className="textarea" rows={2} placeholder="All 38 presets, New mini-pack monthly, Mobile DNG files" value={draft.features} onChange={(e) => setDraft({ ...draft, features: e.target.value })} />
                </div>
              </div>
              <div className="live-preview" aria-live="polite">
                <span className="live-preview-label">Storefront preview — updates as you type</span>
                <div className="live-preview-card">
                  <b>{draft.name.trim() || "Your plan name"}</b>
                  <span>{draftProduct?.name}</span>
                  <span className="live-preview-price">
                    {fmt(Number(draft.price) || 0)}
                    <small>/{draft.interval}</small>
                    {Number(draft.trialDays) > 0 ? <em> · {draft.trialDays} days free first</em> : null}
                  </span>
                </div>
              </div>
              {error ? <p className="error-text" role="alert">{error}</p> : null}
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => { setCreatingPlan(false); setEditingPlan(null); }}>Cancel</button>
                <button type="submit" className="btn btn-accent">{editingPlan ? "Save changes" : "Put it on the shelf"}</button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {editingProduct ? (
        <div className="modal-backdrop" role="presentation" onClick={() => setEditingProduct(null)}>
          <div className="modal modal-wide" role="dialog" aria-modal="true" aria-label={`Edit ${editingProduct.name}`} onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h2>Edit product</h2>
              <button className="icon-btn" onClick={() => setEditingProduct(null)} aria-label="Close">✕</button>
            </div>
            <form onSubmit={submitProduct} noValidate>
              <div className="form-grid">
                <div className="field span-2">
                  <label className="label" htmlFor="prod-name">Name</label>
                  <input id="prod-name" className="input" value={prodDraft.name} onChange={(e) => setProdDraft({ ...prodDraft, name: e.target.value })} />
                </div>
                <div className="field span-2">
                  <label className="label" htmlFor="prod-tagline">Tagline — say what it actually is</label>
                  <textarea id="prod-tagline" className="textarea" rows={3} value={prodDraft.tagline} onChange={(e) => setProdDraft({ ...prodDraft, tagline: e.target.value })} />
                </div>
                <div className="field">
                  <label className="label" htmlFor="prod-kind">Kind</label>
                  <input id="prod-kind" className="input" value={prodDraft.kind} onChange={(e) => setProdDraft({ ...prodDraft, kind: e.target.value })} />
                </div>
                <div className="field">
                  <label className="label" htmlFor="prod-status">Status</label>
                  <select id="prod-status" className="select" value={prodDraft.status} onChange={(e) => setProdDraft({ ...prodDraft, status: e.target.value as PlanStatus })}>
                    <option value="live">Live</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div className="field span-2">
                  <label className="label" htmlFor="prod-note">Creator note (shown on the shelf)</label>
                  <input id="prod-note" className="input" placeholder="e.g. Vol. 3 drops in February" value={prodDraft.note} onChange={(e) => setProdDraft({ ...prodDraft, note: e.target.value })} />
                </div>
              </div>
              <div className="live-preview" aria-live="polite">
                <span className="live-preview-label">Storefront preview — updates as you type</span>
                <StorefrontCard
                  product={{ ...editingProduct, name: prodDraft.name, tagline: prodDraft.tagline, kind: prodDraft.kind, note: prodDraft.note, status: prodDraft.status }}
                  plans={state.plans.filter((pl) => pl.productId === editingProduct.id)}
                  fmt={fmt}
                />
              </div>
              {error ? <p className="error-text" role="alert">{error}</p> : null}
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setEditingProduct(null)}>Cancel</button>
                <button type="submit" className="btn btn-accent">Save product</button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}

function StorefrontCard({ product, plans, fmt }: { product: Product; plans: Plan[]; fmt: (n: number) => string }) {
  const cheapest = plans.length ? plans.reduce((a, b) => (a.price <= b.price ? a : b)) : null;
  return (
    <div className="storefront-card">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={product.photo} alt={product.photoAlt} loading="lazy" />
      <div>
        <span className="kind">{product.kind}</span>
        <h3>{product.name}</h3>
        <p>{product.tagline}</p>
        {product.note ? <p className="product-note">✎ {product.note}</p> : null}
        {cheapest ? (
          <p className="storefront-from">
            from <b>{fmt(cheapest.price)}</b>
            <small>/{cheapest.interval}</small>
            {cheapest.trialDays > 0 ? <em> · {cheapest.trialDays} days free</em> : null}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function StorefrontPreview({
  product, plans, subs, storeName, fmt,
}: {
  product: Product;
  plans: Plan[];
  subs: number;
  storeName: string;
  fmt: (n: number) => string;
}) {
  return (
    <section className="panel storefront" aria-label={`Storefront preview for ${product.name}`}>
      <div className="panel-head">
        <div>
          <h2>Storefront preview</h2>
          <p className="sub">What buyers see on {storeName} — edit the product and this changes live.</p>
        </div>
        <span className="badge badge-live">{subs} subscribers</span>
      </div>
      <div key={product.id + product.name + product.tagline} className="storefront-anim">
        <StorefrontCard product={product} plans={plans} fmt={fmt} />
      </div>
      <ul className="shelf-plans" style={{ marginTop: 14 }}>
        {plans.map((pl) => (
          <li key={pl.id}>
            <span>
              <b>{pl.name}</b>
              <small>{pl.features.join(" · ")}</small>
            </span>
            <span className="shelf-price">
              {fmt(pl.price)}
              <small>/{pl.interval}</small>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function CheckoutDemo({
  sectionRef, onSubscribed, addSubscriber, updateDiscount, logActivity,
}: {
  sectionRef: React.RefObject<HTMLElement | null>;
  onSubscribed: (name: string, planLabel: string, id: string, discountId?: string) => void;
  addSubscriber: ReturnType<typeof useDesk>["addSubscriber"];
  updateDiscount: ReturnType<typeof useDesk>["updateDiscount"];
  logActivity: ReturnType<typeof useDesk>["logActivity"];
}) {
  const { state } = useDesk();
  const fmt = useMoney();
  const livePlans = state.plans.filter((p) => p.status === "live");
  const [planId, setPlanId] = useState(livePlans[0]?.id ?? "");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [card, setCard] = useState("4242 4242 4242 4242");
  const [expiry, setExpiry] = useState("12/28");
  const [cvc, setCvc] = useState("123");
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState<DiscountCode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  const plan = livePlans.find((p) => p.id === planId) ?? livePlans[0];
  const product = plan ? state.products.find((p) => p.id === plan.productId) : undefined;
  const subtotal = plan?.price ?? 0;
  const discountAmt = applied ? Math.round(subtotal * (applied.percentOff / 100) * 100) / 100 : 0;
  const taxAmt = Math.round((subtotal - discountAmt) * (state.workspace.taxRate / 100) * 100) / 100;
  const dueToday = plan && plan.trialDays > 0 ? 0 : Math.round((subtotal - discountAmt + taxAmt) * 100) / 100;

  function applyCode() {
    const clean = code.trim().toUpperCase();
    if (!clean) return setError("Type a code first — PORTO20 works.");
    const found = state.discounts.find((d) => d.code === clean);
    if (!found) return setError(`"${clean}" isn't a code on this desk.`);
    if (found.status === "paused") return setError(`${clean} is paused right now.`);
    if (found.status === "expired" || found.expires < new Date().toISOString().slice(0, 10))
      return setError(`${clean} expired on ${fmtDate(found.expires)}.`);
    if (found.uses >= found.maxUses) return setError(`${clean} has been used up (${found.uses}/${found.maxUses}).`);
    setApplied(found);
    setError(null);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!plan || !product) return;
    if (name.trim().length < 2) return setError("Who's subscribing? Give a name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("That email doesn't look deliverable.");
    if (state.subscribers.some((s) => s.email.toLowerCase() === email.trim().toLowerCase() && s.status !== "canceled"))
      return setError("That email already subscribes — check the Subscribers page.");
    const cardProblem = cardError(card, expiry, cvc);
    if (cardProblem) return setError(cardProblem);
    setError(null);
    setPaying(true);
    setTimeout(() => {
      const now = new Date();
      const renewal = new Date(now);
      if (plan.trialDays > 0) renewal.setDate(renewal.getDate() + plan.trialDays);
      else if (plan.interval === "year") renewal.setFullYear(renewal.getFullYear() + 1);
      else renewal.setMonth(renewal.getMonth() + 1);
      const monthly = (subtotal - discountAmt) / (plan.interval === "year" ? 12 : 1);
      const id = addSubscriber({
        name: name.trim(),
        email: email.trim(),
        productId: product.id,
        planId: plan.id,
        status: plan.trialDays > 0 ? "trialing" : "active",
        mrr: Math.round(monthly * 100) / 100,
        joined: now.toISOString().slice(0, 10),
        renewal: renewal.toISOString().slice(0, 10),
        country: "—",
        city: city.trim() || "Somewhere",
        note: applied
          ? `Came in on ${applied.code} (${applied.percentOff}% off)`
          : "Just checked out from the demo desk",
        lastPaid: plan.trialDays > 0 ? "—" : "Just now",
        cardLast4: card.replace(/\D/g, "").slice(-4),
        spark: [0, Math.round(monthly * 100) / 100],
      });
      if (applied) {
        updateDiscount(applied.id, { uses: applied.uses + 1 });
        logActivity({
          text: `${applied.code} redeemed`,
          detail: `${name.trim()} · ${applied.percentOff}% off ${plan.name}`,
          kind: "discount",
        });
      }
      setPaying(false);
      onSubscribed(name.trim(), `${product.name} · ${plan.name}`, id, applied?.id);
      setName("");
      setEmail("");
      setCity("");
      setCode("");
      setApplied(null);
    }, 800);
  }

  return (
    <section className="panel" aria-label="Demo checkout" ref={sectionRef} style={{ marginTop: 22 }}>
      <div className="panel-head">
        <div>
          <h2>Run a checkout</h2>
          <p className="sub">
            The real flow, minus real money: card format, expiry and discount
            codes are validated, tax uses your Settings rate ({state.workspace.taxRate}%).
          </p>
        </div>
        <span className="badge badge-trialing">demo card 4242…</span>
      </div>
      <form onSubmit={submit} noValidate className="checkout-grid">
        <div>
          <div className="field">
            <label className="label" htmlFor="co-plan">Plan</label>
            <select id="co-plan" className="select" value={planId} onChange={(e) => setPlanId(e.target.value)}>
              {livePlans.map((pl) => (
                <option key={pl.id} value={pl.id}>
                  {state.products.find((p) => p.id === pl.productId)?.name} — {pl.name} · {fmt(pl.price)}/{pl.interval}
                </option>
              ))}
            </select>
          </div>
          <div className="form-grid">
            <div className="field">
              <label className="label" htmlFor="co-name">Buyer name</label>
              <input id="co-name" className="input" placeholder="e.g. Marta Kowalczyk" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="field">
              <label className="label" htmlFor="co-city">City</label>
              <input id="co-city" className="input" placeholder="e.g. Kraków" value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label className="label" htmlFor="co-email">Buyer email</label>
            <input id="co-email" className="input" type="email" placeholder="buyer@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label className="label" htmlFor="co-card">Card number</label>
            <input id="co-card" className="input" inputMode="numeric" autoComplete="cc-number" value={card} onChange={(e) => setCard(formatCardNumber(e.target.value))} />
          </div>
          <div className="form-grid">
            <div className="field">
              <label className="label" htmlFor="co-expiry">Expiry</label>
              <input id="co-expiry" className="input" inputMode="numeric" placeholder="MM/YY" value={expiry} onChange={(e) => setExpiry(formatExpiry(e.target.value))} />
            </div>
            <div className="field">
              <label className="label" htmlFor="co-cvc">CVC</label>
              <input id="co-cvc" className="input" inputMode="numeric" value={cvc} onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))} />
            </div>
          </div>
          <div className="field">
            <label className="label" htmlFor="co-code">Discount code</label>
            <div className="code-row">
              <input id="co-code" className="input" placeholder="PORTO20" value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setApplied(null); }} />
              <button type="button" className="btn btn-ghost" onClick={applyCode}>Apply</button>
            </div>
            {applied ? (
              <p className="hint ok-text">✓ {applied.code} applied — {applied.percentOff}% off.</p>
            ) : (
              <p className="hint">Try PORTO20 or STUDENT35. FOGGYFRIDAY has expired — see what happens.</p>
            )}
          </div>
        </div>
        <div className="checkout-summary" aria-live="polite">
          <h3>Order summary</h3>
          <dl className="kv">
            <div><dt>{product?.name}</dt><dd>{plan?.name}</dd></div>
            <div><dt>Subtotal</dt><dd>{fmt(subtotal)}/{plan?.interval}</dd></div>
            {applied ? <div><dt>{applied.code} (−{applied.percentOff}%)</dt><dd>−{fmt(discountAmt)}</dd></div> : null}
            <div><dt>Tax ({state.workspace.taxRate}%)</dt><dd>{fmt(taxAmt)}</dd></div>
            <div>
              <dt>{plan && plan.trialDays > 0 ? `Due today (${plan.trialDays}-day trial)` : "Due today"}</dt>
              <dd className="checkout-due">{fmt(dueToday)}</dd>
            </div>
          </dl>
          {plan && plan.trialDays > 0 ? (
            <p className="hint">
              First charge of {fmt(Math.round((subtotal - discountAmt + taxAmt) * 100) / 100)} after the trial,
              unless they cancel — reminder goes out 2 days before.
            </p>
          ) : null}
          {error ? <p className="error-text" role="alert">{error}</p> : null}
          <button type="submit" className="btn btn-accent" disabled={paying} style={{ width: "100%", marginTop: 12 }}>
            {paying ? "Processing…" : plan && plan.trialDays > 0 ? "Start free trial (demo)" : `Pay ${fmt(dueToday)} (demo)`}
          </button>
          <p className="hint">Creates a real subscriber in this demo and updates MRR. Undo is in the toast.</p>
        </div>
      </form>
    </section>
  );
}

function DiscountCodes({
  sectionRef, addDiscount, updateDiscount, removeDiscount, showToast,
}: {
  sectionRef: React.RefObject<HTMLElement | null>;
  addDiscount: ReturnType<typeof useDesk>["addDiscount"];
  updateDiscount: ReturnType<typeof useDesk>["updateDiscount"];
  removeDiscount: ReturnType<typeof useDesk>["removeDiscount"];
  showToast: (msg: string, undo?: () => void) => void;
}) {
  const { state } = useDesk();
  const [code, setCode] = useState("");
  const [percent, setPercent] = useState("15");
  const [expires, setExpires] = useState("2027-03-31");
  const [maxUses, setMaxUses] = useState("100");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    const clean = code.trim().toUpperCase();
    const pct = Number(percent);
    const max = Number(maxUses);
    if (!/^[A-Z0-9][A-Z0-9-]{2,23}$/.test(clean))
      return setError("Codes are 3–24 characters: letters, numbers, dashes. No spaces.");
    if (state.discounts.some((d) => d.code === clean))
      return setError(`${clean} already exists — pick another.`);
    if (!Number.isFinite(pct) || pct < 1 || pct > 90)
      return setError("Percent off must be between 1 and 90. (100% is called 'free'.)");
    if (!expires || expires < new Date().toISOString().slice(0, 10))
      return setError("Expiry must be in the future.");
    if (!Number.isFinite(max) || max < 1 || max > 100000)
      return setError("Max uses must be at least 1.");
    addDiscount({
      code: clean,
      percentOff: Math.round(pct),
      expires,
      maxUses: Math.round(max),
      status: "live",
      note: note.trim() || undefined,
    });
    showToast(`Code ${clean} is live — try it in the checkout above.`);
    setCode("");
    setNote("");
    setError(null);
  }

  return (
    <section className="panel" aria-label="Discount codes" ref={sectionRef} style={{ marginTop: 22 }}>
      <div className="panel-head">
        <div>
          <h2>Discount codes</h2>
          <p className="sub">Validated at checkout, counted every redemption.</p>
        </div>
      </div>
      <div className="rows" style={{ marginBottom: 18 }}>
        {state.discounts.map((d, i) => {
          const exhausted = d.uses >= d.maxUses;
          const status = d.status === "expired" || exhausted ? "expired" : d.status;
          return (
            <div className="row-card wide" key={d.id} style={{ animationDelay: `${i * 70}ms` }}>
              <div className="row-main">
                <span className="code-chip">{d.code}</span>
                <div>
                  <div className="row-title">{d.percentOff}% off</div>
                  <div className="row-sub">
                    {d.note ?? "No note"} · expires {fmtDate(d.expires)}
                  </div>
                </div>
              </div>
              <div className="row-meta">
                <span><b>{d.uses}</b> / {d.maxUses} used</span>
                <span className="cohort-bar" aria-hidden="true">
                  <span style={{ width: `${Math.min(100, (d.uses / d.maxUses) * 100)}%` }} />
                </span>
              </div>
              <StatusBadge status={status === "live" ? "active" : status === "paused" ? "paused" : "canceled"} />
              <div className="row-actions">
                {d.status === "live" && !exhausted ? (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => { updateDiscount(d.id, { status: "paused" }); showToast(`${d.code} paused — checkout will refuse it.`, () => updateDiscount(d.id, { status: "live" })); }}>
                    Pause
                  </button>
                ) : d.status === "paused" ? (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => { updateDiscount(d.id, { status: "live" }); showToast(`${d.code} is live again.`); }}>
                    Resume
                  </button>
                ) : null}
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    removeDiscount(d.id);
                    showToast(`${d.code} deleted.`, () => addDiscount({ code: d.code, percentOff: d.percentOff, expires: d.expires, maxUses: d.maxUses, status: d.status, note: d.note }));
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <form onSubmit={submit} noValidate>
        <div className="form-grid">
          <div className="field">
            <label className="label" htmlFor="disc-code">New code</label>
            <input id="disc-code" className="input" placeholder="e.g. DOURO15" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
          </div>
          <div className="field">
            <label className="label" htmlFor="disc-pct">Percent off</label>
            <input id="disc-pct" className="input" type="number" min="1" max="90" value={percent} onChange={(e) => setPercent(e.target.value)} />
          </div>
          <div className="field">
            <label className="label" htmlFor="disc-exp">Expires</label>
            <input id="disc-exp" className="input" type="date" value={expires} onChange={(e) => setExpires(e.target.value)} />
          </div>
          <div className="field">
            <label className="label" htmlFor="disc-max">Max uses</label>
            <input id="disc-max" className="input" type="number" min="1" value={maxUses} onChange={(e) => setMaxUses(e.target.value)} />
          </div>
          <div className="field span-2">
            <label className="label" htmlFor="disc-note">Note (just for you)</label>
            <input id="disc-note" className="input" placeholder="e.g. For the February preset drop" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
        </div>
        {error ? <p className="error-text" role="alert">{error}</p> : null}
        <button type="submit" className="btn btn-accent">Create code</button>
      </form>
    </section>
  );
}
