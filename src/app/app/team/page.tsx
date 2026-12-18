"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Avatar, StatusBadge, Toast, useToast } from "@/components/bits";
import { fmtDate, useDesk } from "@/lib/store";
import type { Role } from "@/lib/types";

const ROLE_HELP: { role: Role; body: string }[] = [
  {
    role: "Owner",
    body: "Full control: billing, payouts, workspace settings and team. One owner per workspace.",
  },
  {
    role: "Admin",
    body: "Manages products, plans and subscribers. Cannot change payouts or delete the workspace.",
  },
  {
    role: "Member",
    body: "Helps customers and views subscribers. Revenue and billing stay hidden.",
  },
];

export default function TeamPage() {
  const { state, inviteMember, setMemberRole, removeMember } = useDesk();
  const { toast, showToast, dismissToast } = useToast();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"role" | "name" | "joined">("role");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("Member");
  const [error, setError] = useState<string | null>(null);

  function onInvite(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Enter the person's name.");
    if (!email.includes("@")) return setError("Enter a valid email address.");
    if (state.team.some((m) => m.email.toLowerCase() === email.trim().toLowerCase())) {
      return setError("That email is already on the team.");
    }
    inviteMember(name.trim(), email.trim(), role);
    showToast(`Invite sent to ${email.trim()} as ${role} (demo).`);
    setName("");
    setEmail("");
    setRole("Member");
    setError(null);
  }

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = state.team.filter(
      (m) => !q || [m.name, m.email, m.role, m.note ?? ""].join(" ").toLowerCase().includes(q),
    );
    const rank = { Owner: 0, Admin: 1, Member: 2 } as const;
    return [...rows].sort((a, b) =>
      sort === "name" ? a.name.localeCompare(b.name)
      : sort === "joined" ? a.joined.localeCompare(b.joined)
      : rank[a.role] - rank[b.role],
    );
  }, [state.team, query, sort]);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Team</h1>
          <p className="sub">
            {state.team.length} people on {state.workspace.name}. Rita edits, Leo covers weekends, Teresa sees payouts. Roles decide who sees revenue.
          </p>
        </div>
      </div>

      <div className="two-col">
        <section aria-label="Team members">
          <div className="toolbar">
            <input className="input" type="search" placeholder="Search team…" aria-label="Search team" value={query} onChange={(e) => setQuery(e.target.value)} />
            <select className="select" aria-label="Sort team" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
              <option value="role">Sort: role</option>
              <option value="name">Sort: name A–Z</option>
              <option value="joined">Sort: joined</option>
            </select>
          </div>
          {visible.length === 0 ? (
            <div className="empty">
              <strong>Nobody matches “{query}”</strong>
              <p>The desk is small — try a first name.</p>
              <div style={{ marginTop: 14 }}>
                <button className="btn btn-ghost btn-sm" onClick={() => setQuery("")}>Clear search</button>
              </div>
            </div>
          ) : null}
          <div className="rows">
            {visible.map((m, i) => (
              <div className="row-card" key={m.id} style={{ animationDelay: `${i * 90}ms` }}>
                <div className="row-main">
                  <Avatar name={m.name} />
                  <div>
                    <div className="row-title">{m.name}</div>
                    <div className="row-sub">{m.email}</div>
                    <div className="row-sub">
                      {m.status === "invited" ? "Invited" : "Joined"} {fmtDate(m.joined)}
                    </div>
                    {m.note ? <div className="row-sub">{m.note}</div> : null}
                  </div>
                </div>
                <div className="row-actions">
                  <span className="badge badge-role">{m.role}</span>
                  <StatusBadge status={m.status === "active" ? "active" : "invited"} />
                  {m.role !== "Owner" ? (
                    <>
                      <label className="label" htmlFor={`role-${m.id}`} style={{ margin: 0 }}>
                        Role
                      </label>
                      <select
                        id={`role-${m.id}`}
                        className="select"
                        style={{ width: "auto", padding: "8px 12px" }}
                        value={m.role}
                        onChange={(e) => {
                          const prev = m.role;
                          setMemberRole(m.id, e.target.value as Role);
                          showToast(`${m.name} is now ${e.target.value}.`, () => setMemberRole(m.id, prev));
                        }}
                      >
                        <option value="Admin">Admin</option>
                        <option value="Member">Member</option>
                      </select>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => {
                          removeMember(m.id);
                          showToast(`${m.name} removed from the team.`, () =>
                            inviteMember(m.name, m.email, m.role),
                          );
                        }}
                      >
                        Remove
                      </button>
                    </>
                  ) : (
                    <span className="row-sub">Workspace owner</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <div>
          <section className="panel" aria-label="Invite a teammate">
            <div className="panel-head">
              <h2>Invite a teammate</h2>
            </div>
            <form onSubmit={onInvite} noValidate>
              <div className="field">
                <label className="label" htmlFor="invite-name">Name</label>
                <input
                  id="invite-name"
                  className="input"
                  placeholder="e.g. Teresa Vale"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="field">
                <label className="label" htmlFor="invite-email">Email</label>
                <input
                  id="invite-email"
                  className="input"
                  type="email"
                  placeholder="teresa@vale.example"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="field">
                <label className="label" htmlFor="invite-role">Role</label>
                <select
                  id="invite-role"
                  className="select"
                  value={role}
                  onChange={(e) => setRole(e.target.value as Role)}
                >
                  <option value="Admin">Admin</option>
                  <option value="Member">Member</option>
                </select>
              </div>
              {error ? <p className="error-text" role="alert">{error}</p> : null}
              <button type="submit" className="btn btn-accent" style={{ width: "100%" }}>
                Send invite
              </button>
              <p className="hint">
                Demo mode: the invite is recorded here; no email is actually sent.
              </p>
            </form>
          </section>

          <section className="panel" aria-label="What each role can do">
            <div className="panel-head">
              <h2>What each role can do</h2>
            </div>
            <div style={{ display: "grid", gap: 14 }}>
              {ROLE_HELP.map((r) => (
                <div key={r.role}>
                  <span className="badge badge-role">{r.role}</span>
                  <p style={{ color: "var(--ink-2)", fontSize: "0.93rem", marginTop: 8 }}>
                    {r.body}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
