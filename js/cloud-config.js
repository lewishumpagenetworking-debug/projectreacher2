// Fill these in after creating a Supabase project (see supabase/schema.sql for setup steps).
// Project Settings -> API -> "Project URL" and "anon public" key.
//
// The anon key is safe to ship in client code by design — Supabase's Row
// Level Security policies (not secrecy of this key) are what protect data.
// Leaving these blank keeps the app running in local-only mode: everything
// works exactly as before, just without cloud sync.
export const SUPABASE_URL = "https://rtftgxyetrsmxpfhfxki.supabase.co";
export const SUPABASE_ANON_KEY = "sb_publishable_zHRiOxv1FqHpOg-Cq1OgyA_aiC-Q1PH";

// Single-owner app: the 6-digit app code signs in to this one fixed account. It is a login
// name only (no mail is ever sent to it), so no personal address is published here.
export const OWNER_LOGIN = "owner@aesthetic-protocol.invalid";
