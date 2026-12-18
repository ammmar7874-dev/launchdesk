"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { revenueSeries } from "@/lib/seed";

export function Brand({ sub }: { sub?: string }) {
  return (
    <span className="brand">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
          <path d="M4 20V9.5L12 4l8 5.5V20" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8.5 20v-6h7v6" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span>
        LaunchDesk
        {sub ? <small>{sub}</small> : null}
      </span>
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const label = status.replace("_", " ");
  return (
    <span className={`badge badge-${status}${status === "past_due" ? " badge-pulse" : ""}`}>
      {label}
    </span>
  );
}

const AVATAR_TONES = ["tone-lime", "tone-cream", "tone-sky", "tone-peach", "tone-mint"];

export function Avatar({
  name,
  photo,
  size,
}: {
  name: string;
  photo?: string;
  size?: number;
}) {
  const [broken, setBroken] = useState(false);
  const initials = name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  const tone =
    AVATAR_TONES[name.split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % AVATAR_TONES.length];
  const style: CSSProperties | undefined = size
    ? { width: size, height: size, fontSize: Math.max(10, size * 0.36) }
    : undefined;
  if (photo && !broken) {
    return (
      <span className="avatar avatar-photo" style={style} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} alt="" loading="lazy" onError={() => setBroken(true)} />
      </span>
    );
  }
  return (
    <span className={`avatar ${tone}`} style={style} aria-hidden="true">
      {initials}
    </span>
  );
}

/** Tiny payment sparkline; flat lines stay honest, upgrades show the step. */
export function Sparkline({ values, width = 64, height = 22 }: { values?: number[]; width?: number; height?: number }) {
  if (!values || values.length < 2) return null;
  const max = Math.max(...values, 1);
  const pts = values
    .map((v, i) => `${((i / (values.length - 1)) * (width - 4) + 2).toFixed(1)},${(height - 3 - (v / max) * (height - 7)).toFixed(1)}`)
    .join(" ");
  const last = values[values.length - 1];
  return (
    <svg className="sparkline" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <polyline points={pts} fill="none" stroke={last === 0 ? "#b25f00" : "#db3e97"} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={width - 2} cy={height - 3 - (last / max) * (height - 7)} r="2.6" fill={last === 0 ? "#b25f00" : "#db3e97"} />
    </svg>
  );
}

/** Hand-drawn annotation arrow + optional circled scribble. */
export function HandArrow({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg className={`hand-arrow ${className}`} viewBox="0 0 90 54" fill="none" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M6 8c22 20 48 30 74 30" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 0" />
      <path d="M68 27l13 11-16 4" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ScribbleCircle({ children }: { children: ReactNode }) {
  return (
    <span className="scribble">
      {children}
      <svg viewBox="0 0 120 44" preserveAspectRatio="none" aria-hidden="true">
        <ellipse cx="60" cy="22" rx="56" ry="18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="340" />
      </svg>
    </span>
  );
}

export interface ToastState {
  message: string;
  undo?: () => void;
  id: number;
}

export function useToast() {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showToast = useCallback((message: string, undo?: () => void) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ message, undo, id: Date.now() });
    timer.current = setTimeout(() => setToast(null), undo ? 6500 : 3600);
  }, []);
  const dismiss = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setToast(null);
  }, []);
  return { toast, showToast, dismissToast: dismiss };
}

export function Toast({
  toast,
  onDismiss,
}: {
  toast: ToastState | null;
  onDismiss?: () => void;
}) {
  if (!toast) return null;
  return (
    <div className="toast" role="status" aria-live="polite" key={toast.id}>
      <span className="toast-check" aria-hidden="true">✓</span>
      <span className="toast-msg">{toast.message}</span>
      {toast.undo ? (
        <button
          type="button"
          className="toast-undo"
          onClick={() => {
            toast.undo?.();
            onDismiss?.();
          }}
        >
          Undo
        </button>
      ) : null}
      <button type="button" className="toast-x" aria-label="Dismiss" onClick={onDismiss}>
        ✕
      </button>
    </div>
  );
}

/** Scroll-reveal wrapper. */
export function Reveal({
  children,
  className = "",
  delay = 0,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "article" | "li";
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} className={`reveal${shown ? " in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  );
}

/** Animated number counter; re-runs when the value changes (live MRR). */
export function Counter({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  duration = 1300,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState(0);
  const fromRef = useRef(0);
  const seen = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const run = () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        fromRef.current = value;
        setDisplay(value);
        return;
      }
      const from = seen.current ? fromRef.current : 0;
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 4);
        const v = from + (value - from) * eased;
        fromRef.current = v;
        setDisplay(v);
        if (t < 1) raf = requestAnimationFrame(tick);
        else seen.current = true;
      };
      raf = requestAnimationFrame(tick);
    };
    if (seen.current) {
      run();
      return () => cancelAnimationFrame(raf);
    }
    if (typeof IntersectionObserver === "undefined") {
      run();
      return () => cancelAnimationFrame(raf);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          run();
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, duration]);

  const formatted = display.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return (
    <span ref={ref} className="counter">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * Interactive revenue chart: hover/tap any month for its exact MRR,
 * range toggle slices the series. Line redraws on range change.
 */
export function RevenueChart({
  compact = false,
  range = 12,
  currencySymbol = "$",
}: {
  compact?: boolean;
  range?: number;
  currencySymbol?: string;
}) {
  const data = revenueSeries.slice(-range);
  const [hover, setHover] = useState<number | null>(null);
  const w = 720;
  const h = compact ? 190 : 260;
  const padL = compact ? 8 : 48;
  const padR = 16;
  const padT = 22;
  const padB = compact ? 12 : 34;
  const max = Math.max(...data.map((d) => d.mrr));
  const yMax = Math.ceil(max / 100) * 100;
  const x = (i: number) =>
    data.length === 1 ? padL : padL + (i / (data.length - 1)) * (w - padL - padR);
  const y = (v: number) => padT + (1 - v / yMax) * (h - padT - padB);
  const line = data.map((d, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(d.mrr).toFixed(1)}`).join(" ");
  const area = `${line} L${x(data.length - 1).toFixed(1)},${(h - padB).toFixed(1)} L${padL},${(h - padB).toFixed(1)} Z`;
  const gridValues = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(yMax * f));
  const last = data[data.length - 1];
  const active = hover !== null ? data[hover] : null;

  return (
    <div className="chart-wrap">
      <svg
        key={range}
        viewBox={`0 0 ${w} ${h}`}
        width="100%"
        role="img"
        aria-label={`Monthly recurring revenue, ${data[0].month} to ${last.month} 2026, ending at ${currencySymbol}${last.mrr.toFixed(2)}`}
        onMouseLeave={() => setHover(null)}
      >
        {!compact &&
          gridValues.map((v) => (
            <g key={v}>
              <line x1={padL} x2={w - padR} y1={y(v)} y2={y(v)} stroke="#c9cde0" strokeWidth="1" />
              <text x={padL - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#6a7099">
                {currencySymbol}
                {v}
              </text>
            </g>
          ))}
        <path className="chart-area" d={area} fill="rgba(0,169,92,0.28)" />
        <path className="chart-line" d={line} pathLength={1} fill="none" stroke="#db3e97" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" />
        {hover !== null && (
          <line x1={x(hover)} x2={x(hover)} y1={padT - 6} y2={h - padB} stroke="#db3e97" strokeWidth="1" strokeDasharray="4 4" opacity="0.55" />
        )}
        {data.map((d, i) => (
          <g key={d.month}>
            <circle
              className="chart-dot"
              style={{ animationDelay: `${350 + i * 80}ms` }}
              cx={x(i)}
              cy={y(d.mrr)}
              r={hover === i ? 7 : i === data.length - 1 ? 6 : 3.5}
              fill={hover === i ? "#db3e97" : "#fffdf8"}
              stroke="#db3e97"
              strokeWidth="2.5"
            />
            <circle
              cx={x(i)}
              cy={y(d.mrr)}
              r="26"
              fill="transparent"
              style={{ cursor: "pointer" }}
              onMouseEnter={() => setHover(i)}
              onClick={() => setHover(i)}
            >
              <title>{`${d.month} 2026 — ${currencySymbol}${d.mrr.toFixed(2)}/mo`}</title>
            </circle>
            {!compact && (
              <text x={x(i)} y={h - 12} textAnchor="middle" fontSize="11" fill={hover === i ? "#db3e97" : "#6a7099"} fontWeight={hover === i ? 800 : 400}>
                {d.month}
              </text>
            )}
          </g>
        ))}
        {active ? (
          <g className="chart-tip" pointerEvents="none">
            <rect
              x={Math.min(Math.max(x(hover!) - 62, padL), w - padR - 124)}
              y={Math.max(y(active.mrr) - 52, 2)}
              width="124"
              height="40"
              rx="10"
              fill="#1c2a6b"
            />
            <text x={Math.min(Math.max(x(hover!), padL + 62), w - padR - 62)} y={Math.max(y(active.mrr) - 52, 2) + 17} textAnchor="middle" fontSize="11" fontWeight="700" fill="#ff8fc4">
              {active.month} 2026
            </text>
            <text x={Math.min(Math.max(x(hover!), padL + 62), w - padR - 62)} y={Math.max(y(active.mrr) - 52, 2) + 34} textAnchor="middle" fontSize="14" fontWeight="800" fill="#ffffff">
              {currencySymbol}
              {active.mrr.toFixed(2)}/mo
            </text>
          </g>
        ) : (
          !compact && (
            <text className="chart-end-label" x={x(data.length - 1)} y={y(last.mrr) - 16} textAnchor="end" fontSize="15" fontWeight="700" fill="#db3e97">
              {currencySymbol}
              {last.mrr.toFixed(2)}/mo
            </text>
          )
        )}
      </svg>
      {!compact && (
        <p className="chart-hint" aria-live="polite">
          {active
            ? `${active.month} 2026: ${currencySymbol}${active.mrr.toFixed(2)}/mo${hover! > 0 ? ` (${active.mrr >= data[hover! - 1].mrr ? "+" : ""}${(active.mrr - data[hover! - 1].mrr).toFixed(2)} vs ${data[hover! - 1].month})` : ""}`
            : "Hover or tap a month — every number is the real seeded MRR."}
        </p>
      )}
    </div>
  );
}
