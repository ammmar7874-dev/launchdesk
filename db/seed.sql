-- LaunchDesk — seed data (mirrors the in-app demo dataset, December 2026)
-- Inês Duarte's store: Duarte Presets & co., Porto. Active MRR = $341.92.
-- Run after db/schema.sql on a free Neon/Supabase PostgreSQL database.

insert into workspaces (id, name, plan, payout_email)
values ('00000000-0000-4000-8000-000000000001', 'Duarte Presets & co.', 'Growth', 'ines@duartepresets.example')
on conflict (id) do nothing;

-- Demo owner. Replace password_hash with a real bcrypt/argon2 hash before any real use.
insert into users (id, email, password_hash, name)
values ('00000000-0000-4000-8000-000000000101', 'demo@launchdesk.app', 'REPLACE_WITH_HASH', 'Inês Duarte')
on conflict (email) do nothing;

insert into team_members (workspace_id, user_id, name, email, role, status, joined_at) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000101', 'Inês Duarte', 'demo@launchdesk.app', 'Owner', 'active', '2026-01-09'),
  ('00000000-0000-4000-8000-000000000001', null, 'Rita Pires', 'rita@duartepresets.example', 'Admin', 'active', '2026-03-02'),
  ('00000000-0000-4000-8000-000000000001', null, 'Leo Martins', 'leo@duartepresets.example', 'Member', 'active', '2026-09-05'),
  ('00000000-0000-4000-8000-000000000001', null, 'Teresa Vale', 'teresa@vale.example', 'Member', 'invited', '2026-12-13')
on conflict (workspace_id, email) do nothing;


insert into products (id, workspace_id, slug, name, tagline, kind, status, accent) values
  ('00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000001', 'presets', 'Salt & Grain — Lightroom Presets Vol. 2', '38 faded-film presets I built shooting the Douro at 6am. Mobile + desktop, with the before/afters.', 'Lightroom presets', 'live', '#c6f24e'),
  ('00000000-0000-4000-8000-000000000202', '00000000-0000-4000-8000-000000000001', 'notion', 'Second Brain, But Messy', 'The Notion template I actually use: client work, preset drops, invoices, and a page just called ''ugh''.', 'Notion template', 'live', '#f2e8cf'),
  ('00000000-0000-4000-8000-000000000203', '00000000-0000-4000-8000-000000000001', 'loops', 'Lo-fi Loops Vol. 3 — Sample Pack', '140 dusty loops recorded off my dad''s old turntable. New pack every month, stems included.', 'Music samples', 'live', '#ffb454'),
  ('00000000-0000-4000-8000-000000000204', '00000000-0000-4000-8000-000000000001', 'figma', 'Figma Auto-Layout Survival Kit', '27 components that don''t explode when the client changes the headline. Built after one too many 2am fixes.', 'Figma kit', 'live', '#8fd3ff'),
  ('00000000-0000-4000-8000-000000000205', '00000000-0000-4000-8000-000000000001', 'porto', 'Porto After Dark — Street Presets', 'Neon, wet cobblestone, sodium lamps. Still testing on my own night walks — waitlist only for now.', 'Lightroom presets', 'draft', '#ff8a7a')
on conflict (workspace_id, slug) do nothing;


insert into plans (id, product_id, slug, name, price_cents, interval, features, status, trial_days) values
  ('00000000-0000-4000-8000-000000000301', '00000000-0000-4000-8000-000000000201', 'presets-club', 'Preset Club', 900, 'month', array['All 38 presets','New mini-pack monthly','Mobile DNG files'], 'live', 7),
  ('00000000-0000-4000-8000-000000000302', '00000000-0000-4000-8000-000000000201', 'presets-year', 'Preset Club, yearly', 8300, 'year', array['Everything in monthly','Vol. 3 included at launch','Price locked forever'], 'live', 7),
  ('00000000-0000-4000-8000-000000000303', '00000000-0000-4000-8000-000000000202', 'notion-drops', 'Template + monthly drops', 1450, 'month', array['Full template','One new page a month','Setup video (12 min, no intro music)'], 'live', 14),
  ('00000000-0000-4000-8000-000000000304', '00000000-0000-4000-8000-000000000202', 'notion-year', 'Template, yearly', 13500, 'year', array['Everything in monthly','Invoice page pack','Price locked forever'], 'live', 14),
  ('00000000-0000-4000-8000-000000000305', '00000000-0000-4000-8000-000000000203', 'loops-bedroom', 'Bedroom producer', 2700, 'month', array['140 loops a month','Stems included','Royalty-free, forever'], 'live', 0),
  ('00000000-0000-4000-8000-000000000306', '00000000-0000-4000-8000-000000000203', 'loops-studio', 'Studio license', 4700, 'month', array['Everything in Bedroom','Use in client work','Full back catalogue'], 'live', 0),
  ('00000000-0000-4000-8000-000000000307', '00000000-0000-4000-8000-000000000203', 'loops-year', 'Bedroom, yearly', 21900, 'year', array['Everything in Bedroom','Two months on me','Price locked forever'], 'live', 0),
  ('00000000-0000-4000-8000-000000000308', '00000000-0000-4000-8000-000000000204', 'figma-solo', 'Solo seat', 1100, 'month', array['27 components','Quarterly updates','Commercial use'], 'live', 7),
  ('00000000-0000-4000-8000-000000000309', '00000000-0000-4000-8000-000000000204', 'figma-team', 'You + your editor', 2350, 'month', array['2 seats','Shared library','Commercial use'], 'live', 7),
  ('00000000-0000-4000-8000-000000000310', '00000000-0000-4000-8000-000000000205', 'porto-waitlist', 'Waitlist price (locked)', 1200, 'month', array['Launch-day access','Waitlist price forever'], 'draft', 0)
on conflict (product_id, slug) do nothing;


insert into subscribers (workspace_id, product_id, plan_id, name, email, status, mrr_cents, joined_at, renewal_at, country) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000302', 'Beatriz Lemos', 'bia@lemosfoto.example', 'active', 692, '2026-02-03', '2027-02-03', 'Portugal'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000203', '00000000-0000-4000-8000-000000000306', 'Callum Reid', 'callum@reidbeats.example', 'active', 4700, '2026-04-18', '2027-01-18', 'United Kingdom'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000202', '00000000-0000-4000-8000-000000000303', 'Marta Kowalczyk', 'marta@kowalczyk.example', 'active', 1450, '2026-03-27', '2026-12-27', 'Poland'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000204', '00000000-0000-4000-8000-000000000309', 'Diego Fuentes', 'diego@fuentesui.example', 'active', 2350, '2026-06-09', '2027-01-09', 'Spain'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000301', 'Anouk Verhoeven', 'anouk@verhoeven.example', 'active', 900, '2026-08-21', '2026-12-21', 'Netherlands'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000202', '00000000-0000-4000-8000-000000000304', 'Freya Lindqvist', 'freya@lindqvist.example', 'active', 1125, '2026-01-19', '2027-01-19', 'Sweden'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000203', '00000000-0000-4000-8000-000000000305', 'Rafael Costa', 'rafa@costaudio.example', 'active', 2700, '2026-05-30', '2026-12-30', 'Brazil'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000204', '00000000-0000-4000-8000-000000000308', 'Chloe Bennett', 'chloe@bennettbrand.example', 'active', 1100, '2026-09-12', '2027-01-12', 'United Kingdom'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000301', 'Kenji Watanabe', 'kenji@watanabe.example', 'active', 900, '2026-07-04', '2027-01-04', 'Japan'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000202', '00000000-0000-4000-8000-000000000303', 'Ingrid Sørensen', 'ingrid@sorensen.example', 'active', 1450, '2026-10-02', '2027-01-02', 'Norway'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000203', '00000000-0000-4000-8000-000000000307', 'Yusuf Demir', 'yusuf@demirloops.example', 'active', 1825, '2026-02-24', '2027-02-24', 'Türkiye'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000204', '00000000-0000-4000-8000-000000000308', 'Amélie Fournier', 'amelie@fournier.example', 'active', 1100, '2026-11-15', '2026-12-15', 'France'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000202', '00000000-0000-4000-8000-000000000303', 'Piotr Nowak', 'piotr@nowakops.example', 'active', 1450, '2026-06-22', '2026-12-22', 'Poland'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000203', '00000000-0000-4000-8000-000000000305', 'Lucia Romano', 'lucia@romanosound.example', 'active', 2700, '2026-08-08', '2027-01-08', 'Italy'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000204', '00000000-0000-4000-8000-000000000309', 'Henrik Dahl', 'henrik@dahlstudio.example', 'active', 2350, '2026-03-11', '2026-12-11', 'Denmark'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000203', '00000000-0000-4000-8000-000000000305', 'Sofia Almeida', 'sofia@almeidashoots.example', 'active', 2700, '2026-09-26', '2026-12-26', 'Portugal'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000203', '00000000-0000-4000-8000-000000000306', 'Caspar Lind', 'caspar@lindmusic.example', 'active', 4700, '2026-10-17', '2026-12-17', 'Sweden'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000202', '00000000-0000-4000-8000-000000000303', 'Nadia Benali', 'nadia@benali.example', 'trialing', 1450, '2026-12-05', '2026-12-19', 'France'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000301', 'Oliver Grant', 'ollie@grantshoots.example', 'trialing', 900, '2026-12-16', '2026-12-23', 'United Kingdom'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000204', '00000000-0000-4000-8000-000000000308', 'Petra Horvat', 'petra@horvatui.example', 'trialing', 1100, '2026-12-14', '2026-12-21', 'Croatia'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000203', '00000000-0000-4000-8000-000000000305', 'Gareth Hughes', 'gareth@hughesbeats.example', 'past_due', 2700, '2026-07-19', '2026-12-14', 'United Kingdom'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000202', '00000000-0000-4000-8000-000000000303', 'Mina Park', 'mina@parknotes.example', 'past_due', 1450, '2026-08-29', '2026-12-12', 'South Korea'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000301', 'Elif Kaya', 'elif@kaya.example', 'paused', 900, '2026-05-14', '2027-01-14', 'Türkiye'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000204', '00000000-0000-4000-8000-000000000308', 'Bruno Silva', 'bruno@silvadesign.example', 'canceled', 1100, '2026-04-06', '2026-11-06', 'Portugal'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000202', '00000000-0000-4000-8000-000000000303', 'Hanna Weiss', 'hanna@weiss.example', 'canceled', 1450, '2026-02-15', '2026-10-15', 'Germany')
on conflict (workspace_id, email, product_id) do nothing;
