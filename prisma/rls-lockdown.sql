-- ==============================================================================
-- Supabase Row-Level Security (RLS) Lockdown for Prisma Tables
-- Run this script once in the Supabase SQL Editor after `npm run db:push`.
--
-- Why: Supabase exposes all tables in the `public` schema via the PostgREST
-- Data API by default. Enabling RLS with zero policies for `anon` and
-- `authenticated` and revoking API privileges completely blocks public Data API
-- access to sensitive tables (like `User` and `Inquiry`), while server-side
-- Prisma (connecting via Postgres role) continues working normally.
-- ==============================================================================

ALTER TABLE public."User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Category" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Project" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."TechCategory" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Technology" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Testimonial" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Inquiry" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."SiteSetting" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."_ProjectToTechnology" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM anon, authenticated;
